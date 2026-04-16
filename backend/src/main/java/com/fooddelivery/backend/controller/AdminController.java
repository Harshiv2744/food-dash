package com.fooddelivery.backend.controller;

import com.fooddelivery.backend.dto.request.AdminUpdateUserRequest;
import com.fooddelivery.backend.dto.request.RestaurantRequest;
import com.fooddelivery.backend.dto.response.AnalyticsResponse;
import com.fooddelivery.backend.dto.response.ApiResponse;
import com.fooddelivery.backend.dto.response.RestaurantResponse;
import com.fooddelivery.backend.dto.response.UserResponse;
import com.fooddelivery.backend.service.AdminService;
import com.fooddelivery.backend.service.RestaurantService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin", description = "Admin monitoring and management APIs")
public class AdminController {

    private final AdminService adminService;
    private final RestaurantService restaurantService;

    @GetMapping("/users")
    @Operation(summary = "Get all users")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllUsers()));
    }

    @DeleteMapping("/users/{id}")
    @Operation(summary = "Delete a user")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) {
        adminService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.success("User deleted", null));
    }

    @PutMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update a user's details")
    public ResponseEntity<ApiResponse<UserResponse>> updateUser(
            @PathVariable Long id,
            @RequestBody AdminUpdateUserRequest request) {
        return ResponseEntity.ok(ApiResponse.success("User updated", adminService.updateUser(id, request)));
    }

    @PostMapping("/restaurants")
    @Operation(summary = "Create a restaurant as admin")
    public ResponseEntity<ApiResponse<RestaurantResponse>> createRestaurant(
            @RequestBody RestaurantRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        RestaurantResponse response = restaurantService.create(request, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Restaurant created", response));
    }

    @GetMapping("/restaurants")
    @Operation(summary = "Get all restaurants")
    public ResponseEntity<ApiResponse<List<RestaurantResponse>>> getAllRestaurants() {
        return ResponseEntity.ok(ApiResponse.success(restaurantService.getAll()));
    }

    @GetMapping("/analytics")
    @Operation(summary = "Get platform analytics")
    public ResponseEntity<ApiResponse<AnalyticsResponse>> getAnalytics() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAnalytics()));
    }
}
