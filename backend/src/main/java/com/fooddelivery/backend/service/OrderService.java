package com.fooddelivery.backend.service;

import com.fooddelivery.backend.dto.request.OrderRequest;
import com.fooddelivery.backend.dto.response.OrderResponse;
import com.fooddelivery.backend.enums.OrderStatus;
import com.fooddelivery.backend.enums.PaymentStatus;
import com.fooddelivery.backend.exception.BadRequestException;
import com.fooddelivery.backend.exception.ResourceNotFoundException;
import com.fooddelivery.backend.exception.UnauthorizedException;
import com.fooddelivery.backend.model.*;
import com.fooddelivery.backend.repository.*;
import com.fooddelivery.backend.util.Mapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final PaymentRepository paymentRepository;
    private final Mapper mapper;

    @Transactional
    public OrderResponse placeOrder(OrderRequest request, String email) {
        User customer = getUser(email);

        Cart cart = cartRepository.findByUser(customer)
                .orElseThrow(() -> new BadRequestException("Cart is empty"));

        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Cart is empty");
        }

        Restaurant restaurant = cart.getItems().get(0).getMenuItem().getRestaurant();

        // Build order
        Order order = Order.builder()
                .customer(customer)
                .restaurant(restaurant)
                .deliveryAddress(request.getDeliveryAddress())
                .status(OrderStatus.PENDING)
                .paymentStatus(PaymentStatus.PENDING)
                .totalAmount(BigDecimal.ZERO)
                .build();

        Order savedOrder = orderRepository.save(order);

        // Build order items from cart
        List<OrderItem> orderItems = cart.getItems().stream().map(ci -> OrderItem.builder()
                .order(savedOrder)
                .menuItem(ci.getMenuItem())
                .quantity(ci.getQuantity())
                .price(ci.getMenuItem().getPrice())
                .build()
        ).collect(Collectors.toList());

        savedOrder.setItems(orderItems);

        BigDecimal subtotal = orderItems.stream()
                .map(oi -> oi.getPrice().multiply(BigDecimal.valueOf(oi.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal deliveryFee = new BigDecimal("40.00");
        BigDecimal tax = subtotal.multiply(new BigDecimal("0.05")).setScale(2, RoundingMode.HALF_UP);
        savedOrder.setTotalAmount(subtotal.add(deliveryFee).add(tax));

        // Create payment record
        Payment payment = Payment.builder()
                .order(savedOrder)
                .amount(savedOrder.getTotalAmount())
                .method(request.getPaymentMethod())
                .status(PaymentStatus.PENDING)
                .build();
        paymentRepository.save(payment);

        // Clear cart
        cart.getItems().clear();
        cartRepository.save(cart);

        return mapper.toOrderResponse(orderRepository.save(savedOrder));
    }

    public List<OrderResponse> getMyOrders(String email) {
        User customer = getUser(email);
        return orderRepository.findByCustomerOrderByCreatedAtDesc(customer)
                .stream().map(mapper::toOrderResponse).collect(Collectors.toList());
    }

    public OrderResponse getOrderById(Long id, String email) {
        User user = getUser(email);
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", id));

        boolean isAdmin = user.getRole() == com.fooddelivery.backend.enums.UserRole.ADMIN;
        boolean isOwner = order.getCustomer().getId().equals(user.getId());
        boolean isRestaurantOwner = order.getRestaurant().getOwner().getId().equals(user.getId());
        boolean isDeliveryPartner = order.getDeliveryPartner() != null && order.getDeliveryPartner().getId().equals(user.getId());

        if (!isAdmin && !isOwner && !isRestaurantOwner && !isDeliveryPartner) {
            throw new UnauthorizedException("Access denied");
        }

        return mapper.toOrderResponse(order);
    }

    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll()
                .stream().map(mapper::toOrderResponse).collect(Collectors.toList());
    }

    public List<OrderResponse> getRestaurantOrders(String email) {
        User owner = getUser(email);
        List<Restaurant> restaurants = restaurantRepository.findByOwner(owner);
        return restaurants.stream()
                .flatMap(r -> orderRepository.findByRestaurantIdOrderByCreatedAtDesc(r.getId()).stream())
                .map(mapper::toOrderResponse)
                .collect(Collectors.toList());
    }

    public List<OrderResponse> getDeliveryOrders(String email) {
        User partner = getUser(email);
        return orderRepository.findByDeliveryPartnerOrderByCreatedAtDesc(partner)
                .stream().map(mapper::toOrderResponse).collect(Collectors.toList());
    }

    @Transactional
    public OrderResponse updateStatus(Long id, OrderStatus status, String email) {
        User user = getUser(email);
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", id));

        boolean isAdmin = user.getRole() == com.fooddelivery.backend.enums.UserRole.ADMIN;
        boolean isRestaurantOwner = order.getRestaurant().getOwner().getId().equals(user.getId());
        boolean isDeliveryPartner = order.getDeliveryPartner() != null && order.getDeliveryPartner().getId().equals(user.getId());

        if (!isAdmin && !isRestaurantOwner && !isDeliveryPartner) {
            throw new UnauthorizedException("You cannot update this order status");
        }

        order.setStatus(status);

        // Auto-assign a random delivery partner when OUT_FOR_DELIVERY
        if (status == OrderStatus.OUT_FOR_DELIVERY && order.getDeliveryPartner() == null) {
            List<com.fooddelivery.backend.model.User> partners =
                    userRepository.findByRole(com.fooddelivery.backend.enums.UserRole.DELIVERY_PARTNER);
            if (!partners.isEmpty()) {
                int randomIndex = (int) (Math.random() * partners.size());
                order.setDeliveryPartner(partners.get(randomIndex));
            }
        }

        return mapper.toOrderResponse(orderRepository.save(order));
    }

    @Transactional
    public OrderResponse payOrder(Long id, String email) {
        User customer = getUser(email);
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", id));

        if (!order.getCustomer().getId().equals(customer.getId())) {
            throw new UnauthorizedException("This is not your order");
        }

        if (order.getPaymentStatus() == PaymentStatus.COMPLETED) {
            throw new BadRequestException("Order already paid");
        }

        // COD orders are paid on delivery, not via this endpoint
        paymentRepository.findByOrder(order).ifPresent(payment -> {
            if (payment.getMethod() == com.fooddelivery.backend.enums.PaymentMethod.COD) {
                throw new BadRequestException("COD orders are paid on delivery");
            }
        });

        // Simulate payment processing
        order.setPaymentStatus(PaymentStatus.COMPLETED);
        order.setStatus(OrderStatus.CONFIRMED);

        paymentRepository.findByOrder(order).ifPresent(payment -> {
            payment.setStatus(PaymentStatus.COMPLETED);
            payment.setTransactionId("TXN-" + System.currentTimeMillis());
            paymentRepository.save(payment);
        });

        return mapper.toOrderResponse(orderRepository.save(order));
    }

    @Transactional
    public OrderResponse cancelOrder(Long id, String email) {
        User customer = getUser(email);
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", id));

        if (!order.getCustomer().getId().equals(customer.getId())) {
            throw new UnauthorizedException("This is not your order");
        }

        if (order.getStatus() == OrderStatus.PREPARING
                || order.getStatus() == OrderStatus.OUT_FOR_DELIVERY
                || order.getStatus() == OrderStatus.DELIVERED
                || order.getStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Order cannot be cancelled once preparation has started");
        }

        order.setStatus(OrderStatus.CANCELLED);

        // Refund payment if already paid
        paymentRepository.findByOrder(order).ifPresent(payment -> {
            if (payment.getStatus() == PaymentStatus.COMPLETED) {
                payment.setStatus(PaymentStatus.FAILED);
                paymentRepository.save(payment);
            }
        });
        order.setPaymentStatus(PaymentStatus.FAILED);

        return mapper.toOrderResponse(orderRepository.save(order));
    }

    public List<OrderResponse> filterOrders(OrderStatus status) {
        return orderRepository.findByStatus(status)
                .stream().map(mapper::toOrderResponse).collect(Collectors.toList());
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
