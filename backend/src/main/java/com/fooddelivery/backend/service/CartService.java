package com.fooddelivery.backend.service;

import com.fooddelivery.backend.dto.request.CartRequest;
import com.fooddelivery.backend.dto.response.CartResponse;
import com.fooddelivery.backend.exception.BadRequestException;
import com.fooddelivery.backend.exception.ResourceNotFoundException;
import com.fooddelivery.backend.model.Cart;
import com.fooddelivery.backend.model.CartItem;
import com.fooddelivery.backend.model.MenuItem;
import com.fooddelivery.backend.model.User;
import com.fooddelivery.backend.repository.CartItemRepository;
import com.fooddelivery.backend.repository.CartRepository;
import com.fooddelivery.backend.repository.MenuItemRepository;
import com.fooddelivery.backend.repository.UserRepository;
import com.fooddelivery.backend.util.Mapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final MenuItemRepository menuItemRepository;
    private final UserRepository userRepository;
    private final Mapper mapper;

    public CartResponse getCart(String email) {
        User user = getUser(email);
        Cart cart = cartRepository.findByUser(user).orElse(Cart.builder().user(user).build());
        return buildCartResponse(cart);
    }

    @Transactional
    public CartResponse addItem(CartRequest request, String email) {
        User user = getUser(email);
        MenuItem menuItem = menuItemRepository.findById(request.getMenuItemId())
                .orElseThrow(() -> new ResourceNotFoundException("MenuItem", request.getMenuItemId()));

        if (!menuItem.getIsAvailable()) {
            throw new BadRequestException("This item is currently unavailable");
        }

        Cart cart = cartRepository.findByUser(user)
                .orElseGet(() -> cartRepository.save(Cart.builder().user(user).build()));

        // Enforce single-restaurant cart
        if (!cart.getItems().isEmpty()) {
            Long existingRestaurantId = cart.getItems().get(0).getMenuItem().getRestaurant().getId();
            if (!existingRestaurantId.equals(menuItem.getRestaurant().getId())) {
                throw new BadRequestException("Cart can only contain items from one restaurant. Clear cart first.");
            }
        }

        Optional<CartItem> existing = cartItemRepository.findByCartAndMenuItem(cart, menuItem);
        if (existing.isPresent()) {
            CartItem ci = existing.get();
            ci.setQuantity(ci.getQuantity() + request.getQuantity());
            cartItemRepository.save(ci);
        } else {
            CartItem ci = CartItem.builder()
                    .cart(cart)
                    .menuItem(menuItem)
                    .quantity(request.getQuantity())
                    .build();
            cartItemRepository.save(ci);
        }

        // Re-fetch with eager join to get fully loaded cart
        Cart updated = cartRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));
        return buildCartResponse(updated);
    }

    @Transactional
    public CartResponse removeItem(Long cartItemId, String email) {
        User user = getUser(email);
        Cart cart = cartRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));

        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("CartItem", cartItemId));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new BadRequestException("Item does not belong to your cart");
        }

        cartItemRepository.delete(item);
        cartItemRepository.flush();

        Cart updated = cartRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));
        return buildCartResponse(updated);
    }

    @Transactional
    public CartResponse updateItem(Long cartItemId, int quantity, String email) {
        User user = getUser(email);
        Cart cart = cartRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));

        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("CartItem", cartItemId));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new BadRequestException("Item does not belong to your cart");
        }

        if (quantity <= 0) {
            cartItemRepository.delete(item);
            cartItemRepository.flush();
        } else {
            item.setQuantity(quantity);
            cartItemRepository.save(item);
        }

        Cart updated = cartRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));
        return buildCartResponse(updated);
    }

    @Transactional
    public void clearCart(String email) {
        User user = getUser(email);
        cartRepository.findByUser(user).ifPresent(cart -> {
            cart.getItems().clear();
            cartRepository.save(cart);
        });
    }

    private CartResponse buildCartResponse(Cart cart) {
        var items = cart.getItems().stream()
                .map(mapper::toCartItemResponse)
                .collect(Collectors.toList());

        java.math.BigDecimal total = items.stream()
                .map(i -> i.getPrice().multiply(java.math.BigDecimal.valueOf(i.getQuantity())))
                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);
        int count = items.stream().mapToInt(i -> i.getQuantity()).sum();

        return CartResponse.builder()
                .id(cart.getId())
                .items(items)
                .total(total)
                .itemCount(count)
                .build();
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
