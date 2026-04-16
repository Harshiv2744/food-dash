package com.fooddelivery.backend.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "restaurants")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Restaurant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String description;

    @Column(nullable = false)
    private String cuisine;

    @Column(nullable = false)
    private String address;

    private String phone;

    @Column(columnDefinition = "DOUBLE DEFAULT 0.0")
    private Double rating;

    private String imageUrl;

    @Column(nullable = false)
    private Boolean isActive = true;

    private String deliveryTime;

    private String priceRange;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @OneToMany(mappedBy = "restaurant", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<MenuItem> menuItems;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
