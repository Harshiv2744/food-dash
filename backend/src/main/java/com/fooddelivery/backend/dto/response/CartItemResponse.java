package com.fooddelivery.backend.dto.response;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Builder
public class CartItemResponse {
    private Long id;
    private Long menuItemId;
    private String menuItemName;
    private BigDecimal price;
    private String imageUrl;
    private Boolean isVeg;
    private Integer quantity;
    private BigDecimal subtotal;
    private Long restaurantId;
    private String restaurantName;
}
