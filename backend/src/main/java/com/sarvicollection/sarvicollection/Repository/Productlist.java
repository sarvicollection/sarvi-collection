package com.sarvicollection.sarvicollection.Repository;

import com.sarvicollection.sarvicollection.Models.Productbase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface Productlist extends JpaRepository<Productbase, Long>, JpaSpecificationExecutor<Productbase> {
    List<Productbase> findByActiveTrueOrderByCreatedAtDesc();
    Optional<Productbase> findFirstByBarcodeIgnoreCase(String barcode);
    long countByActiveTrue();
    long countByStockQuantityLessThanEqual(int threshold);

    @Query("SELECT COALESCE(SUM(p.stockQuantity), 0) FROM Productbase p")
    long sumTotalStockUnits();

    @Query("SELECT DISTINCT p.brand FROM Productbase p WHERE p.brand IS NOT NULL AND p.brand <> '' AND p.active = true ORDER BY p.brand")
    List<String> findDistinctActiveBrands();

    interface CategoryProductCount {
        Long getCategoryId();
        long getProductCount();
    }

    @Query("SELECT p.category.id AS categoryId, COUNT(p.id) AS productCount FROM Productbase p WHERE p.category IS NOT NULL GROUP BY p.category.id")
    List<CategoryProductCount> countProductsByCategory();
}
