package com.fooddelivery.backend.service;

import com.fooddelivery.backend.dto.request.RestaurantRequest;
import com.fooddelivery.backend.dto.response.RestaurantResponse;
import com.fooddelivery.backend.enums.UserRole;
import com.fooddelivery.backend.exception.ResourceNotFoundException;
import com.fooddelivery.backend.exception.UnauthorizedException;
import com.fooddelivery.backend.model.Restaurant;
import com.fooddelivery.backend.model.User;
import com.fooddelivery.backend.repository.RatingRepository;
import com.fooddelivery.backend.repository.RestaurantRepository;
import com.fooddelivery.backend.repository.UserRepository;
import com.fooddelivery.backend.util.Mapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RestaurantService {

    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;
    private final RatingRepository ratingRepository;
    private final Mapper mapper;

    private RestaurantResponse toResponse(Restaurant r) {
        RestaurantResponse resp = mapper.toRestaurantResponse(r);
        Long count = ratingRepository.getRatingCount(r);
        resp.setRatingCount(count != null ? count : 0L);
        return resp;
    }

    public List<RestaurantResponse> getAllActive() {
        return restaurantRepository.findByIsActiveTrue()
                .stream().map(mapper::toRestaurantResponse).collect(Collectors.toList());
    }

    public List<RestaurantResponse> search(String search, String cuisine, Double minRating) {
        String searchParam  = (search  != null && !search.isBlank())  ? search.trim()  : null;
        String cuisineParam = (cuisine != null && !cuisine.isBlank()) ? cuisine.trim() : null;
        return restaurantRepository.search(searchParam, cuisineParam, minRating)
                .stream().map(mapper::toRestaurantResponse).collect(Collectors.toList());
    }

    public List<RestaurantResponse> getAll() {
        return restaurantRepository.findAll()
                .stream().map(mapper::toRestaurantResponse).collect(Collectors.toList());
    }

    public RestaurantResponse getById(Long id) {
        Restaurant r = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant", id));
        return toResponse(r);
    }

    public RestaurantResponse create(RestaurantRequest request, String callerEmail) {
        // Use ownerEmail from request if provided (admin assigning to owner), else use caller
        String ownerEmail = (request.getOwnerEmail() != null && !request.getOwnerEmail().isBlank())
                ? request.getOwnerEmail()
                : callerEmail;

        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + ownerEmail));

        Restaurant restaurant = Restaurant.builder()
                .name(request.getName())
                .description(request.getDescription())
                .cuisine(request.getCuisine())
                .address(request.getAddress())
                .phone(request.getPhone())
                .imageUrl(request.getImageUrl())
                .deliveryTime(request.getDeliveryTime())
                .priceRange(request.getPriceRange())
                .rating(0.0)
                .isActive(true)
                .owner(owner)
                .build();

        return toResponse(restaurantRepository.save(restaurant));
    }

    public RestaurantResponse update(Long id, RestaurantRequest request, String email) {
        Restaurant restaurant = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant", id));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Allow owner or admin
        boolean isAdmin = user.getRole() == UserRole.ADMIN;
        if (!isAdmin && !restaurant.getOwner().getId().equals(user.getId())) {
            throw new UnauthorizedException("You don't own this restaurant");
        }

        restaurant.setName(request.getName());
        restaurant.setDescription(request.getDescription());
        restaurant.setCuisine(request.getCuisine());
        restaurant.setAddress(request.getAddress());
        restaurant.setPhone(request.getPhone());
        if (request.getImageUrl() != null)
            restaurant.setImageUrl(request.getImageUrl());
        if (request.getDeliveryTime() != null)
            restaurant.setDeliveryTime(request.getDeliveryTime());
        if (request.getPriceRange() != null)
            restaurant.setPriceRange(request.getPriceRange());
        if (request.getIsActive() != null)
            restaurant.setIsActive(request.getIsActive());

        // Allow admin to reassign owner
        if (request.getOwnerEmail() != null && !request.getOwnerEmail().isBlank()) {
            User newOwner = userRepository.findByEmail(request.getOwnerEmail())
                    .orElseThrow(() -> new ResourceNotFoundException("Owner not found: " + request.getOwnerEmail()));
            restaurant.setOwner(newOwner);
        }

        return toResponse(restaurantRepository.save(restaurant));
    }

    public void delete(Long id, String email) {
        Restaurant restaurant = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant", id));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        boolean isAdmin = user.getRole() == UserRole.ADMIN;
        if (!isAdmin && !restaurant.getOwner().getId().equals(user.getId())) {
            throw new UnauthorizedException("You don't own this restaurant");
        }

        restaurantRepository.delete(restaurant);
    }

    public List<RestaurantResponse> getMyRestaurants(String email) {
        User owner = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return restaurantRepository.findByOwner(owner)
                .stream().map(mapper::toRestaurantResponse).collect(Collectors.toList());
    }
}
