package com.sarvicollection.sarvicollection.Models;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "productbase", indexes = {
        @Index(name = "idx_product_active_created", columnList = "active, createdAt"),
        @Index(name = "idx_product_category", columnList = "category_id"),
        @Index(name = "idx_product_subcategory", columnList = "subcategory_id"),
        @Index(name = "idx_product_collection", columnList = "collection_id"),
        @Index(name = "idx_product_barcode", columnList = "barcode"),
        @Index(name = "idx_product_price", columnList = "price")
})
@Data
public class Productbase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(length = 2500)
    private String description;

    // Preserved existing column for backward compatibility
    @Lob
    private byte[] product;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "collection_id")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private StoreCollection collection;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subcategory_id")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Subcategory subcategory;

    private String barcode;

    private Double purchasePrice = 0.0;

    private double price;

    private Double discountPrice;

    private String brand;

    private Integer stockQuantity = 0;

    private boolean active = true;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder ASC, id ASC")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<ProductImage> images = new ArrayList<>();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<ProductVariant> variants = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    /**
     * Returns the per-unit discount amount clamped to {@code [0, price]}.
     * {@code discountPrice} stores the fixed rupee discount subtracted from {@code price}.
     */
    @Transient
    public double resolveUnitDiscount() {
        if (discountPrice == null || discountPrice <= 0) {
            return 0.0;
        }
        return Math.min(Math.max(0.0, price), discountPrice);
    }

    /** Returns the effective selling price per unit after subtracting {@link #resolveUnitDiscount()}. */
    @Transient
    public double resolveEffectivePrice() {
        return Math.max(0.0, price - resolveUnitDiscount());
    }
}
