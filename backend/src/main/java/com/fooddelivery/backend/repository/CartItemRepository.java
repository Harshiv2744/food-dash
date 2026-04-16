package com.fooddelivery.backend.repository;

import com.fooddelivery.backend.model.Cart;
import com.fooddelivery.backend.model.CartItem;
import com.fooddelivery.backend.model.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    Optional<CartItem> findByCartAndMenuItem(Cart cart, MenuItem menuItem);
}
