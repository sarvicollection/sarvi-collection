package com.sarvicollection.sarvicollection.Repository;

import com.sarvicollection.sarvicollection.Models.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {
    List<ProductVariant> findByProductId(Long productId);
    List<ProductVariant> findByProductIdInOrderByIdAsc(List<Long> productIds);
    Optional<ProductVariant> findByProductIdAndSizeIgnoreCaseAndColourIgnoreCase(Long productId, String size, String colour);

    @Query("SELECT DISTINCT v.size FROM ProductVariant v WHERE v.size IS NOT NULL AND v.size <> '' ORDER BY v.size")
    List<String> findDistinctSizes();

    @Query("SELECT DISTINCT v.colour FROM ProductVariant v WHERE v.colour IS NOT NULL AND v.colour <> '' ORDER BY v.colour")
    List<String> findDistinctColours();

    long countByStockQuantityLessThanEqual(int threshold);
}

