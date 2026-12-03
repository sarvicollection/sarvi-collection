package com.sarvicollection.sarvicollection.Repository;

import com.sarvicollection.sarvicollection.Models.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductImageRepository extends JpaRepository<ProductImage, Long> {
    List<ProductImage> findByProductIdOrderByDisplayOrderAscIdAsc(Long productId);

    /** Metadata projection that excludes {@code imageData} LOB bytes from catalog/detail reads. */
    interface ProductImageMeta {
        Long getProductId();
        Long getId();
        String getImageUrl();
        String getAltText();
        boolean isPrimaryImage();
        Integer getDisplayOrder();
    }

    @Query("""
            SELECT i.product.id AS productId,
                   i.id AS id,
                   i.imageUrl AS imageUrl,
                   i.altText AS altText,
                   i.primaryImage AS primaryImage,
                   i.displayOrder AS displayOrder
            FROM ProductImage i
            WHERE i.product.id IN :productIds
            ORDER BY i.displayOrder ASC, i.id ASC
            """)
    List<ProductImageMeta> findMetadataByProductIds(@Param("productIds") List<Long> productIds);
}

