package com.fooddelivery.backend.service;

import com.fooddelivery.backend.dto.request.AdminUpdateUserRequest;
import com.fooddelivery.backend.dto.response.AnalyticsResponse;
import com.fooddelivery.backend.dto.response.UserResponse;
import com.fooddelivery.backend.enums.OrderStatus;
import com.fooddelivery.backend.enums.UserRole;
import com.fooddelivery.backend.exception.BadRequestException;
import com.fooddelivery.backend.exception.ResourceNotFoundException;
import com.fooddelivery.backend.model.User;
import com.fooddelivery.backend.repository.OrderRepository;
import com.fooddelivery.backend.repository.RestaurantRepository;
import com.fooddelivery.backend.repository.UserRepository;
import com.fooddelivery.backend.util.Mapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final OrderRepository orderRepository;
    private final Mapper mapper;

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll()
                .stream().map(mapper::toUserResponse).collect(Collectors.toList());
    }

    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
        userRepository.delete(user);
    }

    public UserResponse updateUser(Long id, AdminUpdateUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));

        if (request.getName() != null && !request.getName().isBlank())
            user.setName(request.getName());

        if (request.getEmail() != null && !request.getEmail().isBlank()
                && !request.getEmail().equalsIgnoreCase(user.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail()))
                throw new BadRequestException("Email already in use");
            user.setEmail(request.getEmail());
        }

        if (request.getPhone() != null && !request.getPhone().isBlank())
            user.setPhone(request.getPhone());

        if (request.getAddress() != null)
            user.setAddress(request.getAddress());

        if (request.getRole() != null)
            user.setRole(UserRole.valueOf(request.getRole()));

        userRepository.save(user);
        return mapper.toUserResponse(user);
    }

    public AnalyticsResponse getAnalytics() {
        long totalUsers = userRepository.count();
        long totalRestaurants = restaurantRepository.count();
        long totalOrders = orderRepository.count();
        BigDecimal revenue = orderRepository.getTotalRevenue();

        Map<String, Long> ordersByStatus = Arrays.stream(OrderStatus.values())
                .collect(Collectors.toMap(
                        Enum::name,
                        status -> orderRepository.countByStatus(status)
                ));

        return AnalyticsResponse.builder()
                .totalUsers(totalUsers)
                .totalRestaurants(totalRestaurants)
                .totalOrders(totalOrders)
                .totalRevenue(revenue != null ? revenue : BigDecimal.ZERO)
                .ordersByStatus(ordersByStatus)
                .build();
    }
}
