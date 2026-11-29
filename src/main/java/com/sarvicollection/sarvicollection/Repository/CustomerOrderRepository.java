package com.sarvicollection.sarvicollection.Repository;

import com.sarvicollection.sarvicollection.Models.CustomerOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, Long> {
    List<CustomerOrder> findAllByOrderByCreatedAtDesc();
    Optional<CustomerOrder> findByOrderNumber(String orderNumber);
    long countByStatus(CustomerOrder.OrderStatus status);

    @Modifying
    @Query("UPDATE OrderItem oi SET oi.product = null WHERE oi.product.id = :productId")
    void detachProductFromOrderItems(@Param("productId") Long productId);
}

