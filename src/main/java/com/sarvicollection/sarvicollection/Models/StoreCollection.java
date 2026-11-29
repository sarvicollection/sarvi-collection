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
@Table(name = "store_collections", indexes = {
        @Index(name = "idx_collection_active_order", columnList = "active, displayOrder")
})
@Data
public class StoreCollection {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(unique = true)
    private String slug;

    @Column(length = 500)
    private String description;

    private String imageUrl;

    @Lob
    private byte[] imageData;

    private String imageContentType;

    private Integer displayOrder = 0;

    private boolean active = true;

    @OneToMany(mappedBy = "collection")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Category> categories = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    public void ensureSlug() {
        if ((this.slug == null || this.slug.isBlank()) && this.name != null) {
            this.slug = Category.toSlug(this.name);
        }
    }
}

