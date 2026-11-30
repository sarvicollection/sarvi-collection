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
@Table(name = "category", indexes = {
        @Index(name = "idx_category_active_order", columnList = "active, displayOrder"),
        @Index(name = "idx_category_collection", columnList = "collection_id")
})
@Data
public class Category {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Preserved existing column for backward compatibility
    private String productname;

    @Column(nullable = false)
    private String name;

    @Column(unique = true)
    private String slug;

    @Column(length = 500)
    private String description;

    private String imageUrl;

    private boolean active = true;

    private Integer displayOrder = 0;

    @Lob
    private byte[] category;

    private String imageContentType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "collection_id")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private StoreCollection collection;

    @OneToMany(mappedBy = "category", cascade = CascadeType.ALL, orphanRemoval = true)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Subcategory> subcategories = new ArrayList<>();

    @OneToMany(mappedBy = "category")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Productbase> products = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    public void syncLegacyFields() {
        if (this.name == null && this.productname != null) {
            this.name = this.productname;
        } else if (this.productname == null && this.name != null) {
            this.productname = this.name;
        }
        if ((this.slug == null || this.slug.isBlank()) && this.name != null) {
            this.slug = toSlug(this.name);
        }
    }

    public static String toSlug(String input) {
        if (input == null) return "";
        return input.trim().toLowerCase()
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-");
    }
}
