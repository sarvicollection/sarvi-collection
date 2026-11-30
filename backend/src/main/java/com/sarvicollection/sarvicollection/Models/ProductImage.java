package com.sarvicollection.sarvicollection.Models;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@Entity
@Table(name = "product_image", indexes = {
        @Index(name = "idx_product_image_product", columnList = "product_id, displayOrder")
})
@Data
public class ProductImage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 1000)
    private String imageUrl;

    @Lob
    private byte[] imageData;

    private String contentType;

    private String altText;

    private boolean primaryImage = false;

    private Integer displayOrder = 0;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Productbase product;
}

