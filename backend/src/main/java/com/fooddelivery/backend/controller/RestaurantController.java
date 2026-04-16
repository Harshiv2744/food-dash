package com.fooddelivery.backend.controller;

import com.fooddelivery.backend.dto.request.RestaurantRequest;
import com.fooddelivery.backend.dto.response.ApiResponse;
import com.fooddelivery.backend.dto.response.RestaurantResponse;
import com.fooddelivery.backend.service.RatingService;
import com.fooddelivery.backend.service.RestaurantService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/restaurants")
@RequiredArgsConstructor
@Tag(name = "Restaurants", description = "Restaurant management APIs")
public class RestaurantController {

    private final RestaurantService restaurantService;
    private final RatingService ratingService;

    @GetMapping
    @Operation(summary = "Get all active restaurants (public)")
    public ResponseEntity<ApiResponse<List<RestaurantResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(restaurantService.getAllActive()));
    }

    @GetMapping("/search")
    @Operation(summary = "Search restaurants by name, cuisine, or minimum rating (public)")
    public ResponseEntity<ApiResponse<List<RestaurantResponse>>> search(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String cuisine,
            @RequestParam(required = false) Double minRating) {
        return ResponseEntity.ok(ApiResponse.success(restaurantService.search(search, cuisine, minRating)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get restaurant by ID (public)")
    public ResponseEntity<ApiResponse<RestaurantResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(restaurantService.getById(id)));
    }

    @GetMapping("/my")
    @Operation(summary = "Get restaurants owned by current user")
    public ResponseEntity<ApiResponse<List<RestaurantResponse>>> getMyRestaurants(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(restaurantService.getMyRestaurants(userDetails.getUsername())));
    }

    @PostMapping
    @Operation(summary = "Create a new restaurant (RESTAURANT_OWNER)")
    public ResponseEntity<ApiResponse<RestaurantResponse>> create(
            @Valid @RequestBody RestaurantRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        RestaurantResponse response = restaurantService.create(request, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Restaurant created", response));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update restaurant (RESTAURANT_OWNER / ADMIN)")
    public ResponseEntity<ApiResponse<RestaurantResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody RestaurantRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        RestaurantResponse response = restaurantService.update(id, request, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Restaurant updated", response));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete restaurant (RESTAURANT_OWNER / ADMIN)")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        restaurantService.delete(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Restaurant deleted", null));
    }

    @PostMapping("/{id}/rate")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Rate a restaurant (1-5 stars, requires a delivered order)")
    public ResponseEntity<ApiResponse<Double>> rate(
            @PathVariable Long id,
            @RequestBody Map<String, Integer> body,
            @AuthenticationPrincipal UserDetails userDetails) {
        double newRating = ratingService.rateRestaurant(id, body.get("stars"), userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Rating submitted", newRating));
    }

    @GetMapping("/{id}/my-rating")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Get current user's rating for a restaurant")
    public ResponseEntity<ApiResponse<Integer>> getMyRating(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(ratingService.getMyRating(id, userDetails.getUsername())));
    }
}
