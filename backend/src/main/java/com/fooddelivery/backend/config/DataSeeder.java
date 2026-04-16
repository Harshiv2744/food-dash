package com.fooddelivery.backend.config;

import com.fooddelivery.backend.enums.UserRole;
import com.fooddelivery.backend.model.MenuItem;
import com.fooddelivery.backend.model.Restaurant;
import com.fooddelivery.backend.model.User;
import com.fooddelivery.backend.repository.MenuItemRepository;
import com.fooddelivery.backend.repository.RestaurantRepository;
import com.fooddelivery.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final MenuItemRepository menuItemRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already seeded — skipping.");
            return;
        }

        log.info("Seeding database with sample data...");

        // ── Users ──────────────────────────────────────────────────────────
        User customer = userRepository.save(User.builder()
                .name("John Customer").email("customer@test.com")
                .password(passwordEncoder.encode("password123"))
                .phone("9876543210").address("456 Customer St, Bangalore")
                .role(UserRole.CUSTOMER).build());

        User owner1 = userRepository.save(User.builder()
                .name("Raj Owner").email("owner@test.com")
                .password(passwordEncoder.encode("password123"))
                .phone("9876543211").role(UserRole.RESTAURANT_OWNER).build());

        User owner2 = userRepository.save(User.builder()
                .name("Priya Owner").email("owner2@test.com")
                .password(passwordEncoder.encode("password123"))
                .phone("9876543216").role(UserRole.RESTAURANT_OWNER).build());

        User delivery = userRepository.save(User.builder()
                .name("Mike Delivery").email("delivery@test.com")
                .password(passwordEncoder.encode("password123"))
                .phone("9876543212").role(UserRole.DELIVERY_PARTNER).build());

        User admin = userRepository.save(User.builder()
                .name("Admin User").email("admin@test.com")
                .password(passwordEncoder.encode("password123"))
                .phone("9876543213").role(UserRole.ADMIN).build());

        // ── Restaurants ────────────────────────────────────────────────────
        Restaurant spiceGarden = restaurantRepository.save(Restaurant.builder()
                .name("Spice Garden").description("Authentic Indian cuisine with a modern twist")
                .cuisine("Indian").address("123 MG Road, Bangalore").phone("9876543210")
                .rating(4.5).imageUrl("https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600")
                .isActive(true).deliveryTime("30-40 min").priceRange("$$").owner(owner1).build());

        Restaurant pizzaParadise = restaurantRepository.save(Restaurant.builder()
                .name("Pizza Paradise").description("Wood-fired pizzas and Italian favorites")
                .cuisine("Italian").address("45 Brigade Road, Bangalore").phone("9876543211")
                .rating(4.3).imageUrl("https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600")
                .isActive(true).deliveryTime("25-35 min").priceRange("$").owner(owner1).build());

        Restaurant dragonWok = restaurantRepository.save(Restaurant.builder()
                .name("Dragon Wok").description("Sizzling Chinese and Thai dishes")
                .cuisine("Chinese").address("78 Koramangala, Bangalore").phone("9876543212")
                .rating(4.1).imageUrl("https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600")
                .isActive(true).deliveryTime("35-45 min").priceRange("$$").owner(owner2).build());

        Restaurant burgerBarn = restaurantRepository.save(Restaurant.builder()
                .name("Burger Barn").description("Gourmet burgers and crispy fries")
                .cuisine("American").address("12 Indiranagar, Bangalore").phone("9876543213")
                .rating(4.6).imageUrl("https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=600")
                .isActive(true).deliveryTime("20-30 min").priceRange("$").owner(owner2).build());

        Restaurant sushiZen = restaurantRepository.save(Restaurant.builder()
                .name("Sushi Zen").description("Fresh Japanese sushi and ramen")
                .cuisine("Japanese").address("90 Whitefield, Bangalore").phone("9876543214")
                .rating(4.7).imageUrl("https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600")
                .isActive(true).deliveryTime("40-50 min").priceRange("$$$").owner(owner2).build());

        Restaurant tacoFiesta = restaurantRepository.save(Restaurant.builder()
                .name("Taco Fiesta").description("Vibrant Mexican street food")
                .cuisine("Mexican").address("34 HSR Layout, Bangalore").phone("9876543215")
                .rating(4.2).imageUrl("https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600")
                .isActive(true).deliveryTime("25-35 min").priceRange("$").owner(owner1).build());

        // ── Menu Items — Spice Garden ──────────────────────────────────────
        menuItemRepository.save(MenuItem.builder().name("Butter Chicken")
               

                .description("Creamy tomato-based chicken curry").price(new BigDecimal("320.00"))
                .category("Main Course").imageUrl("https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400")
                .isAvailable(true).isVeg(false).restaurant(spiceGarden).build());

        menuItemRepository.save(MenuItem.builder().name("Paneer Tikka")
                .description("Grilled cottage cheese with spices").price(new BigDecimal("250.00"))
                .category("Starters").imageUrl("https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400")
                .isAvailable(true).isVeg(true).restaurant(spiceGarden).build());

        menuItemRepository.save(MenuItem.builder().name("Biryani")
                .description("Fragrant basmati rice with spiced meat").price(new BigDecimal("280.00"))
                .category("Main Course").imageUrl("https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400")
                .isAvailable(true).isVeg(false).restaurant(spiceGarden).build());

        menuItemRepository.save(MenuItem.builder().name("Dal Makhani")
                .description("Slow-cooked black lentils in cream").price(new BigDecimal("220.00"))
                .category("Main Course").imageUrl("https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400")
                .isAvailable(true).isVeg(true).restaurant(spiceGarden).build());

        menuItemRepository.save(MenuItem.builder().name("Gulab Jamun")
                .description("Sweet milk dumplings in sugar syrup").price(new BigDecimal("120.00"))
                .category("Desserts").imageUrl("https://images.unsplash.com/photo-1601303516534-bf4c3b5b5b5b?w=400")
                .isAvailable(true).isVeg(true).restaurant(spiceGarden).build());

        menuItemRepository.save(MenuItem.builder().name("Garlic Naan")
                .description("Soft leavened bread with garlic butter").price(new BigDecimal("60.00"))
                .category("Breads").imageUrl("https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400")
                .isAvailable(true).isVeg(true).restaurant(spiceGarden).build());

        // ── Menu Items — Pizza Paradise ────────────────────────────────────
        menuItemRepository.save(MenuItem.builder().name("Margherita Pizza")
                .description("Classic tomato, mozzarella, basil").price(new BigDecimal("350.00"))
                .category("Pizza").imageUrl("https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400")
                .isAvailable(true).isVeg(true).restaurant(pizzaParadise).build());

        menuItemRepository.save(MenuItem.builder().name("Pepperoni Pizza")
                .description("Loaded pepperoni with cheese").price(new BigDecimal("420.00"))
                .category("Pizza").imageUrl("https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400")
                .isAvailable(true).isVeg(false).restaurant(pizzaParadise).build());

        menuItemRepository.save(MenuItem.builder().name("Garlic Bread")
                .description("Buttery garlic bread with herbs").price(new BigDecimal("150.00"))
                .category("Sides").imageUrl("https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=400")
                .isAvailable(true).isVeg(true).restaurant(pizzaParadise).build());

        menuItemRepository.save(MenuItem.builder().name("Pasta Arrabbiata")
                .description("Penne in spicy tomato sauce").price(new BigDecimal("280.00"))
                .category("Pasta").imageUrl("https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?w=400")
                .isAvailable(true).isVeg(true).restaurant(pizzaParadise).build());

        // ── Menu Items — Dragon Wok ────────────────────────────────────────
        menuItemRepository.save(MenuItem.builder().name("Hakka Noodles")
                .description("Stir-fried noodles with vegetables").price(new BigDecimal("200.00"))
                .category("Main Course").imageUrl("https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400")
                .isAvailable(true).isVeg(true).restaurant(dragonWok).build());

        menuItemRepository.save(MenuItem.builder().name("Manchurian")
                .description("Indo-Chinese vegetable manchurian").price(new BigDecimal("220.00"))
                .category("Starters").imageUrl("https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400")
                .isAvailable(true).isVeg(true).restaurant(dragonWok).build());

        menuItemRepository.save(MenuItem.builder().name("Fried Rice")
                .description("Wok-tossed rice with egg and vegetables").price(new BigDecimal("180.00"))
                .category("Main Course").imageUrl("https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400")
                .isAvailable(true).isVeg(false).restaurant(dragonWok).build());

        menuItemRepository.save(MenuItem.builder().name("Spring Rolls")
                .description("Crispy rolls with vegetable filling").price(new BigDecimal("160.00"))
                .category("Starters").imageUrl("https://images.unsplash.com/photo-1548507769-f4f2e9b3b5b5?w=400")
                .isAvailable(true).isVeg(true).restaurant(dragonWok).build());

        // ── Menu Items — Burger Barn ───────────────────────────────────────
        menuItemRepository.save(MenuItem.builder().name("Classic Burger")
                .description("Juicy beef patty with fresh toppings").price(new BigDecimal("280.00"))
                .category("Burgers").imageUrl("https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400")
                .isAvailable(true).isVeg(false).restaurant(burgerBarn).build());

        menuItemRepository.save(MenuItem.builder().name("Cheese Fries")
                .description("Crispy fries with melted cheese").price(new BigDecimal("180.00"))
                .category("Sides").imageUrl("https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400")
                .isAvailable(true).isVeg(true).restaurant(burgerBarn).build());

        menuItemRepository.save(MenuItem.builder().name("Veggie Burger")
                .description("Grilled veggie patty with lettuce and tomato").price(new BigDecimal("240.00"))
                .category("Burgers").imageUrl("https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400")
                .isAvailable(true).isVeg(true).restaurant(burgerBarn).build());

        menuItemRepository.save(MenuItem.builder().name("Milkshake")
                .description("Thick creamy chocolate milkshake").price(new BigDecimal("150.00"))
                .category("Drinks").imageUrl("https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400")
                .isAvailable(true).isVeg(true).restaurant(burgerBarn).build());

        // ── Menu Items — Sushi Zen ─────────────────────────────────────────
        menuItemRepository.save(MenuItem.builder().name("Salmon Nigiri")
                .description("Fresh salmon over seasoned rice").price(new BigDecimal("480.00"))
                .category("Nigiri").imageUrl("https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400")
                .isAvailable(true).isVeg(false).restaurant(sushiZen).build());

        menuItemRepository.save(MenuItem.builder().name("Vegetable Maki")
                .description("Cucumber and avocado maki rolls").price(new BigDecimal("320.00"))
                .category("Maki").imageUrl("https://images.unsplash.com/photo-1562802378-063ec186a863?w=400")
                .isAvailable(true).isVeg(true).restaurant(sushiZen).build());

        menuItemRepository.save(MenuItem.builder().name("Chicken Ramen")
                .description("Rich broth with noodles and chicken").price(new BigDecimal("380.00"))
                .category("Ramen").imageUrl("https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400")
                .isAvailable(true).isVeg(false).restaurant(sushiZen).build());

        // ── Menu Items — Taco Fiesta ───────────────────────────────────────
        menuItemRepository.save(MenuItem.builder().name("Chicken Tacos")
                .description("Grilled chicken with salsa and guacamole").price(new BigDecimal("260.00"))
                .category("Tacos").imageUrl("https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400")
                .isAvailable(true).isVeg(false).restaurant(tacoFiesta).build());

        menuItemRepository.save(MenuItem.builder().name("Bean Burrito")
                .description("Loaded burrito with beans, rice and cheese").price(new BigDecimal("220.00"))
                .category("Burritos").imageUrl("https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400")
                .isAvailable(true).isVeg(true).restaurant(tacoFiesta).build());

        menuItemRepository.save(MenuItem.builder().name("Nachos")
                .description("Crispy nachos with cheese dip and jalapeños").price(new BigDecimal("200.00"))
                .category("Starters").imageUrl("https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=400")
                .isAvailable(true).isVeg(true).restaurant(tacoFiesta).build());

        log.info("✅ Seeded: 5 users, 6 restaurants, 25 menu items.");
    }
}
