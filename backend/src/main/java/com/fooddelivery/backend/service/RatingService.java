package com.fooddelivery.backend.service;

import com.fooddelivery.backend.exception.BadRequestException;
import com.fooddelivery.backend.exception.ResourceNotFoundException;
import com.fooddelivery.backend.exception.UnauthorizedException;
import com.fooddelivery.backend.model.Rating;
import com.fooddelivery.backend.model.Restaurant;
import com.fooddelivery.backend.model.User;
import com.fooddelivery.backend.repository.OrderRepository;
import com.fooddelivery.backend.repository.RatingRepository;
import com.fooddelivery.backend.repository.RestaurantRepository;
import com.fooddelivery.backend.repository.UserRepository;
import com.fooddelivery.backend.enums.OrderStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
public class RatingService {

    private final RatingRepository ratingRepository;
    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    @Transactional
    public double rateRestaurant(Long restaurantId, int stars, String email) {
        if (stars < 1 || stars > 5) {
            throw new BadRequestException("Rating must be between 1 and 5");
        }

        User customer = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant", restaurantId));

        // Must have at least one delivered order from this restaurant
        boolean hasDeliveredOrder = orderRepository
                .findByCustomerOrderByCreatedAtDesc(customer)
                .stream()
                .anyMatch(o -> o.getRestaurant().getId().equals(restaurantId)
                        && o.getStatus() == OrderStatus.DELIVERED);

        if (!hasDeliveredOrder) {
            throw new UnauthorizedException("You can only rate a restaurant after a delivered order");
        }

        // Upsert: update existing rating or create new one
        Rating rating = ratingRepository.findByCustomerAndRestaurant(customer, restaurant)
                .orElse(Rating.builder().customer(customer).restaurant(restaurant).build());
        rating.setStars(stars);
        ratingRepository.save(rating);

        // Recalculate and persist average
        Double avg = ratingRepository.getAverageRating(restaurant);
        double newAvg = avg != null
                ? BigDecimal.valueOf(avg).setScale(1, RoundingMode.HALF_UP).doubleValue()
                : stars;
        restaurant.setRating(newAvg);
        restaurantRepository.save(restaurant);

        return newAvg;
    }

    public Integer getMyRating(Long restaurantId, String email) {
        User customer = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant", restaurantId));
        return ratingRepository.findByCustomerAndRestaurant(customer, restaurant)
                .map(Rating::getStars)
                .orElse(null);
    }
}
