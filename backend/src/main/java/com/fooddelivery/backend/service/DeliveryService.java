package com.fooddelivery.backend.service;

import com.fooddelivery.backend.dto.response.OrderResponse;
import com.fooddelivery.backend.enums.OrderStatus;
import com.fooddelivery.backend.enums.PaymentMethod;
import com.fooddelivery.backend.enums.PaymentStatus;
import com.fooddelivery.backend.exception.BadRequestException;
import com.fooddelivery.backend.exception.ResourceNotFoundException;
import com.fooddelivery.backend.exception.UnauthorizedException;
import com.fooddelivery.backend.model.Order;
import com.fooddelivery.backend.model.User;
import com.fooddelivery.backend.repository.OrderRepository;
import com.fooddelivery.backend.repository.PaymentRepository;
import com.fooddelivery.backend.repository.UserRepository;
import com.fooddelivery.backend.util.Mapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DeliveryService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final PaymentRepository paymentRepository;
    private final Mapper mapper;

    public List<OrderResponse> getAssignedDeliveries(String email) {
        User partner = getUser(email);
        return orderRepository.findByDeliveryPartnerOrderByCreatedAtDesc(partner)
                .stream()
                .filter(o -> o.getStatus() != OrderStatus.DELIVERED && o.getStatus() != OrderStatus.CANCELLED)
                .map(mapper::toOrderResponse)
                .collect(Collectors.toList());
    }

    public List<OrderResponse> getDeliveryHistory(String email) {
        User partner = getUser(email);
        return orderRepository.findByDeliveryPartnerOrderByCreatedAtDesc(partner)
                .stream()
                .filter(o -> o.getStatus() == OrderStatus.DELIVERED)
                .map(mapper::toOrderResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public OrderResponse updateDeliveryStatus(Long orderId, OrderStatus status, String email) {
        User partner = getUser(email);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));

        if (order.getDeliveryPartner() == null || !order.getDeliveryPartner().getId().equals(partner.getId())) {
            throw new UnauthorizedException("This delivery is not assigned to you");
        }

        // Validate allowed transitions for delivery partner
        if (status != OrderStatus.OUT_FOR_DELIVERY && status != OrderStatus.DELIVERED) {
            throw new BadRequestException("Delivery partner can only set OUT_FOR_DELIVERY or DELIVERED");
        }

        order.setStatus(status);

        // Auto-complete payment for COD orders on delivery
        if (status == OrderStatus.DELIVERED && order.getPaymentStatus() != PaymentStatus.COMPLETED) {
            paymentRepository.findByOrder(order).ifPresent(payment -> {
                if (payment.getMethod() == PaymentMethod.COD) {
                    payment.setStatus(PaymentStatus.COMPLETED);
                    payment.setTransactionId("COD-" + System.currentTimeMillis());
                    paymentRepository.save(payment);
                    order.setPaymentStatus(PaymentStatus.COMPLETED);
                }
            });
        }

        return mapper.toOrderResponse(orderRepository.save(order));
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
