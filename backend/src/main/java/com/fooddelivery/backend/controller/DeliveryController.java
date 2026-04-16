package com.fooddelivery.backend.controller;

import com.fooddelivery.backend.dto.response.ApiResponse;
import com.fooddelivery.backend.dto.response.OrderResponse;
import com.fooddelivery.backend.enums.OrderStatus;
import com.fooddelivery.backend.service.DeliveryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/delivery")
@RequiredArgsConstructor
@Tag(name = "Delivery", description = "Delivery partner APIs")
public class DeliveryController {

    private final DeliveryService deliveryService;

    @GetMapping("/active")
    @Operation(summary = "Get active deliveries assigned to partner")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getActive(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(deliveryService.getAssignedDeliveries(userDetails.getUsername())));
    }

    @GetMapping("/history")
    @Operation(summary = "Get delivery history")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getHistory(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(deliveryService.getDeliveryHistory(userDetails.getUsername())));
    }

    @PutMapping("/{orderId}/status")
    @Operation(summary = "Update delivery status (OUT_FOR_DELIVERY or DELIVERED)")
    public ResponseEntity<ApiResponse<OrderResponse>> updateStatus(
            @PathVariable Long orderId,
            @RequestParam OrderStatus status,
            @AuthenticationPrincipal UserDetails userDetails) {
        OrderResponse response = deliveryService.updateDeliveryStatus(orderId, status, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Delivery status updated", response));
    }
}
