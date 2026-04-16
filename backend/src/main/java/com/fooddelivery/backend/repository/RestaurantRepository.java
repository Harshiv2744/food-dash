package com.fooddelivery.backend.repository;

import com.fooddelivery.backend.model.Restaurant;
import com.fooddelivery.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RestaurantRepository extends JpaRepository<Restaurant, Long> {
    List<Restaurant> findByIsActiveTrue();
    List<Restaurant> findByCuisineIgnoreCase(String cuisine);
    List<Restaurant> findByOwner(User owner);
    Optional<Restaurant> findByIdAndOwner(Long id, User owner);
    List<Restaurant> findByNameContainingIgnoreCase(String name);

    @Query("""
        SELECT r FROM Restaurant r
        WHERE r.isActive = true
          AND (:search IS NULL OR LOWER(r.name) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(r.cuisine) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:cuisine IS NULL OR LOWER(r.cuisine) = LOWER(:cuisine))
          AND (:minRating IS NULL OR (r.rating IS NOT NULL AND r.rating >= :minRating))
        ORDER BY r.rating DESC
        """)
    List<Restaurant> search(
        @Param("search") String search,
        @Param("cuisine") String cuisine,
        @Param("minRating") Double minRating
    );
}
