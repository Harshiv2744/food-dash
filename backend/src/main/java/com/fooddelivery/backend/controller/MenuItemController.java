package com.fooddelivery.backend.controller;

import com.fooddelivery.backend.dto.request.MenuItemRequest;
import com.fooddelivery.backend.dto.response.ApiResponse;
import com.fooddelivery.backend.dto.response.MenuItemResponse;
import com.fooddelivery.backend.service.MenuItemService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/menu")
@RequiredArgsConstructor
@Tag(name = "Menu", description = "Menu item management APIs")
public class MenuItemController {

    private final MenuItemService menuItemService;

    @GetMapping("/restaurant/{restaurantId}")
    @Operation(summary = "Get menu items by restaurant (public)")
    public ResponseEntity<ApiResponse<List<MenuItemResponse>>> getByRestaurant(@PathVariable Long restaurantId) {
        return ResponseEntity.ok(ApiResponse.success(menuItemService.getByRestaurant(restaurantId)));
    }

    @PostMapping
    @Operation(summary = "Add menu item (RESTAURANT_OWNER)")
    public ResponseEntity<ApiResponse<MenuItemResponse>> create(
            @Valid @RequestBody MenuItemRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        MenuItemResponse response = menuItemService.create(request, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Menu item created", response));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update menu item (RESTAURANT_OWNER / ADMIN)")
    public ResponseEntity<ApiResponse<MenuItemResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody MenuItemRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        MenuItemResponse response = menuItemService.update(id, request, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Menu item updated", response));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete menu item (RESTAURANT_OWNER / ADMIN)")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        menuItemService.delete(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Menu item deleted", null));
    }
}
