package com.sarvicollection.sarvicollection.Service;

import com.sarvicollection.sarvicollection.Dto.DashboardStatsDto;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AdminDashboardService {

    private final EntityManager entityManager;

    @Transactional(readOnly = true)
    public DashboardStatsDto getStats() {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1);

        Object[] row = (Object[]) entityManager.createNativeQuery("""
                SELECT
                    p.total_products,
                    p.active_products,
                    p.total_stock_units,
                    (SELECT COUNT(*) FROM category),
                    (SELECT COUNT(*) FROM subcategory),
                    (SELECT COUNT(*) FROM store_collections),
                    p.low_stock_count,
                    p.out_of_stock_count,
                    o.total_orders,
                    o.pending_orders,
                    o.total_revenue,
                    b.total_bills,
                    b.sales_today,
                    b.estimated_gross_profit
                FROM (
                    SELECT
                        COUNT(*) AS total_products,
                        COUNT(*) FILTER (WHERE active = true) AS active_products,
                        COALESCE(SUM(stock_quantity), 0) AS total_stock_units,
                        COUNT(*) FILTER (WHERE stock_quantity <= 5) AS low_stock_count,
                        COUNT(*) FILTER (WHERE stock_quantity <= 0) AS out_of_stock_count
                    FROM productbase
                ) p
                CROSS JOIN (
                    SELECT
                        COUNT(*) AS total_orders,
                        COUNT(*) FILTER (WHERE status = 'PENDING') AS pending_orders,
                        COALESCE(SUM(total_amount) FILTER (WHERE status <> 'CANCELLED'), 0) AS total_revenue
                    FROM customer_orders
                ) o
                CROSS JOIN (
                    SELECT
                        COUNT(*) AS total_bills,
                        COALESCE(SUM(grand_total) FILTER (WHERE created_at >= :startOfDay AND created_at < :endOfDay), 0) AS sales_today,
                        COALESCE(SUM(estimated_profit), 0) AS estimated_gross_profit
                    FROM pos_bills
                ) b
                """)
                .setParameter("startOfDay", startOfDay)
                .setParameter("endOfDay", endOfDay)
                .getSingleResult();

        DashboardStatsDto stats = new DashboardStatsDto();
        stats.setTotalProducts(((Number) row[0]).longValue());
        stats.setActiveProducts(((Number) row[1]).longValue());
        stats.setTotalStockUnits(((Number) row[2]).longValue());
        stats.setTotalCategories(((Number) row[3]).longValue());
        stats.setTotalSubcategories(((Number) row[4]).longValue());
        stats.setTotalCollections(((Number) row[5]).longValue());
        stats.setLowStockCount(((Number) row[6]).longValue());
        stats.setOutOfStockCount(((Number) row[7]).longValue());
        stats.setTotalOrders(((Number) row[8]).longValue());
        stats.setPendingOrders(((Number) row[9]).longValue());
        stats.setTotalRevenue(((Number) row[10]).doubleValue());
        stats.setTotalBills(((Number) row[11]).longValue());
        stats.setSalesToday(((Number) row[12]).doubleValue());
        stats.setEstimatedGrossProfit(((Number) row[13]).doubleValue());
        return stats;
    }
}
