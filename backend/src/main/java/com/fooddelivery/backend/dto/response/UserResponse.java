package com.fooddelivery.backend.dto.response;

import com.fooddelivery.backend.enums.UserRole;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class UserResponse {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String address;
    private String savedAddresses;
    private UserRole role;
    private LocalDateTime createdAt;
}
