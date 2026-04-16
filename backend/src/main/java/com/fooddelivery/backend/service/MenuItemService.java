package com.fooddelivery.backend.service;

import com.fooddelivery.backend.dto.request.MenuItemRequest;
import com.fooddelivery.backend.dto.response.MenuItemResponse;
import com.fooddelivery.backend.enums.UserRole;
import com.fooddelivery.backend.exception.ResourceNotFoundException;
import com.fooddelivery.backend.exception.UnauthorizedException;
import com.fooddelivery.backend.model.MenuItem;
import com.fooddelivery.backend.model.Restaurant;
import com.fooddelivery.backend.model.User;
import com.fooddelivery.backend.repository.MenuItemRepository;
import com.fooddelivery.backend.repository.RestaurantRepository;
import com.fooddelivery.backend.repository.UserRepository;
import com.fooddelivery.backend.util.Mapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MenuItemService {

    private final MenuItemRepository menuItemRepository;
    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;
    private final Mapper mapper;

    public List<MenuItemResponse> getByRestaurant(Long restaurantId) {
        return menuItemRepository.findByRestaurantId(restaurantId)
                .stream().map(mapper::toMenuItemResponse).collect(Collectors.toList());
    }

    public MenuItemResponse create(MenuItemRequest request, String email) {
        Restaurant restaurant = restaurantRepository.findById(request.getRestaurantId())
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant", request.getRestaurantId()));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        boolean isAdmin = user.getRole() == UserRole.ADMIN;
        if (!isAdmin && !restaurant.getOwner().getId().equals(user.getId())) {
            throw new UnauthorizedException("You don't own this restaurant");
        }

        MenuItem item = MenuItem.builder()
                .name(request.getName())
                .description(request.getDescription())
                .price(request.getPrice())
                .category(request.getCategory())
                .imageUrl(request.getImageUrl())
                .isVeg(request.getIsVeg() != null ? request.getIsVeg() : false)
                .isAvailable(request.getIsAvailable() != null ? request.getIsAvailable() : true)
                .restaurant(restaurant)
                .build();

        return mapper.toMenuItemResponse(menuItemRepository.save(item));
    }

    public MenuItemResponse update(Long id, MenuItemRequest request, String email) {
        MenuItem item = menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("MenuItem", id));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        boolean isAdmin = user.getRole() == UserRole.ADMIN;
        if (!isAdmin && !item.getRestaurant().getOwner().getId().equals(user.getId())) {
            throw new UnauthorizedException("You don't own this menu item");
        }

        item.setName(request.getName());
        item.setDescription(request.getDescription());
        item.setPrice(request.getPrice());
        item.setCategory(request.getCategory());
        if (request.getImageUrl() != null) item.setImageUrl(request.getImageUrl());
        if (request.getIsVeg() != null) item.setIsVeg(request.getIsVeg());
        if (request.getIsAvailable() != null) item.setIsAvailable(request.getIsAvailable());

        return mapper.toMenuItemResponse(menuItemRepository.save(item));
    }

    public void delete(Long id, String email) {
        MenuItem item = menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("MenuItem", id));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        boolean isAdmin = user.getRole() == UserRole.ADMIN;
        if (!isAdmin && !item.getRestaurant().getOwner().getId().equals(user.getId())) {
            throw new UnauthorizedException("You don't own this menu item");
        }

        menuItemRepository.delete(item);
    }
}
