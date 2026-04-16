package com.fooddelivery.backend.repository;

import com.fooddelivery.backend.model.Rating;
import com.fooddelivery.backend.model.Restaurant;
import com.fooddelivery.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface RatingRepository extends JpaRepository<Rating, Long> {
    Optional<Rating> findByCustomerAndRestaurant(User customer, Restaurant restaurant);

    @Query("SELECT AVG(r.stars) FROM Rating r WHERE r.restaurant = :restaurant")
    Double getAverageRating(@Param("restaurant") Restaurant restaurant);

    @Query("SELECT COUNT(r) FROM Rating r WHERE r.restaurant = :restaurant")
    Long getRatingCount(@Param("restaurant") Restaurant restaurant);
}
