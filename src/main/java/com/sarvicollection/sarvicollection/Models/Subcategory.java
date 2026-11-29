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
@Table(name = "subcategory", indexes = {
        @Index(name = "idx_subcategory_cat_active", columnList = "category_id, active, displayOrder")
})
@Data
public class Subcategory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(unique = true)
    private String slug;

    @Column(length = 500)
    private String description;

    private String imageUrl;

    private boolean active = true;

    private Integer displayOrder = 0;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Category category;

    @OneToMany(mappedBy = "subcategory")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Productbase> products = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    public void ensureSlug() {
        if ((this.slug == null || this.slug.isBlank()) && this.name != null) {
            String prefix = category != null && category.getSlug() != null ? category.getSlug() + "-" : "";
            this.slug = prefix + Category.toSlug(this.name);
        }
    }
}

