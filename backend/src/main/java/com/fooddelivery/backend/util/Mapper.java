package com.fooddelivery.backend.util;

import com.fooddelivery.backend.dto.response.*;
import com.fooddelivery.backend.model.*;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.stream.Collectors;

@Component
public class Mapper {

    public UserResponse toUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .address(user.getAddress())
                .savedAddresses(user.getSavedAddresses())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .build();
    }

    public RestaurantResponse toRestaurantResponse(Restaurant r) {
        return RestaurantResponse.builder()
                .id(r.getId())
                .name(r.getName())
                .description(r.getDescription())
                .cuisine(r.getCuisine())
                .address(r.getAddress())
                .phone(r.getPhone())
                .rating(r.getRating())
                .imageUrl(r.getImageUrl())
                .isActive(r.getIsActive())
                .deliveryTime(r.getDeliveryTime())
                .priceRange(r.getPriceRange())
                .ownerId(r.getOwner().getId())
                .ownerName(r.getOwner().getName())
                .createdAt(r.getCreatedAt())
                .build();
    }

    public MenuItemResponse toMenuItemResponse(MenuItem m) {
        return MenuItemResponse.builder()
                .id(m.getId())
                .name(m.getName())
                .description(m.getDescription())
                .price(m.getPrice())
                .category(m.getCategory())
                .imageUrl(m.getImageUrl())
                .isAvailable(m.getIsAvailable())
                .isVeg(m.getIsVeg())
                .restaurantId(m.getRestaurant().getId())
                .restaurantName(m.getRestaurant().getName())
                .build();
    }

    public CartItemResponse toCartItemResponse(CartItem ci) {
        MenuItem mi = ci.getMenuItem();
        String restaurantName = (mi.getRestaurant() != null) ? mi.getRestaurant().getName() : "";
        Long restaurantId = (mi.getRestaurant() != null) ? mi.getRestaurant().getId() : null;
        return CartItemResponse.builder()
                .id(ci.getId())
                .menuItemId(mi.getId())
                .menuItemName(mi.getName())
                .price(mi.getPrice())
                .imageUrl(mi.getImageUrl())
                .isVeg(mi.getIsVeg())
                .quantity(ci.getQuantity())
                .subtotal(mi.getPrice().multiply(BigDecimal.valueOf(ci.getQuantity())))
                .restaurantId(restaurantId)
                .restaurantName(restaurantName)
                .build();
    }

    public OrderItemResponse toOrderItemResponse(OrderItem oi) {
        return OrderItemResponse.builder()
                .id(oi.getId())
                .menuItemId(oi.getMenuItem().getId())
                .menuItemName(oi.getMenuItem().getName())
                .quantity(oi.getQuantity())
                .price(oi.getPrice())
                .build();
    }

    public OrderResponse toOrderResponse(Order o) {
        return OrderResponse.builder()
                .id(o.getId())
                .customerId(o.getCustomer().getId())
                .customerName(o.getCustomer().getName())
                .restaurantId(o.getRestaurant().getId())
                .restaurantName(o.getRestaurant().getName())
                .deliveryPartnerId(o.getDeliveryPartner() != null ? o.getDeliveryPartner().getId() : null)
                .deliveryPartnerName(o.getDeliveryPartner() != null ? o.getDeliveryPartner().getName() : null)
                .items(o.getItems().stream().map(this::toOrderItemResponse).collect(Collectors.toList()))
                .totalAmount(o.getTotalAmount())
                .status(o.getStatus())
                .paymentStatus(o.getPaymentStatus())
                .deliveryAddress(o.getDeliveryAddress())
                .createdAt(o.getCreatedAt())
                .updatedAt(o.getUpdatedAt())
                .build();
    }

    public PaymentResponse toPaymentResponse(Payment p) {
        return PaymentResponse.builder()
                .id(p.getId())
                .orderId(p.getOrder().getId())
                .amount(p.getAmount())
                .status(p.getStatus())
                .method(p.getMethod())
                .transactionId(p.getTransactionId())
                .createdAt(p.getCreatedAt())
                .build();
    }
}
