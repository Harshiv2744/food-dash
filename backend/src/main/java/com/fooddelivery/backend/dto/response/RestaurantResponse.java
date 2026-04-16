package com.fooddelivery.backend.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class RestaurantResponse {
    private Long id;
    private String name;
    private String description;
    private String cuisine;
    private String address;
    private String phone;
    private Double rating;
    private Long ratingCount;
    private String imageUrl;
    private Boolean isActive;
    private String deliveryTime;
    private String priceRange;
    private Long ownerId;
    private String ownerName;
    private LocalDateTime createdAt;
}
