package com.sarvicollection.sarvicollection.Repository;

import com.sarvicollection.sarvicollection.Models.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface BillRepository extends JpaRepository<Bill, Long> {
    List<Bill> findAllByOrderByCreatedAtDesc();
    Optional<Bill> findByBillNumberIgnoreCase(String billNumber);
    Optional<Bill> findTopByBillNumberStartingWithOrderByBillNumberDesc(String prefix);

    @Query("SELECT COALESCE(SUM(b.grandTotal), 0) FROM Bill b WHERE b.createdAt >= :start AND b.createdAt < :end")
    double sumSalesBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT COALESCE(SUM(b.estimatedProfit), 0) FROM Bill b")
    double sumEstimatedProfit();

    @Modifying
    @Query("UPDATE BillItem bi SET bi.product = null WHERE bi.product.id = :productId")
    void detachProductFromBillItems(@Param("productId") Long productId);
}

