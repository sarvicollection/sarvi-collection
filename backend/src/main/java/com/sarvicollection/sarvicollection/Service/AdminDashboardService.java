package com.sarvicollection.sarvicollection.Service;

import com.sarvicollection.sarvicollection.Dto.DashboardStatsDto;
import com.sarvicollection.sarvicollection.Models.CustomerOrder;
import com.sarvicollection.sarvicollection.Repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AdminDashboardService {

    private final Productlist productlist;
    private final Categorybase categorybase;
    private final SubcategoryRepository subcategoryRepository;
    private final StoreCollectionRepository collectionRepository;
    private final CustomerOrderRepository orderRepository;
    private final BillRepository billRepository;

    @Transactional(readOnly = true)
    public DashboardStatsDto getStats() {
        DashboardStatsDto stats = new DashboardStatsDto();
        stats.setTotalProducts(productlist.count());
        stats.setActiveProducts(productlist.countByActiveTrue());
        stats.setTotalStockUnits(productlist.sumTotalStockUnits());
        stats.setTotalCategories(categorybase.count());
        stats.setTotalSubcategories(subcategoryRepository.count());
        stats.setTotalCollections(collectionRepository.count());
        stats.setLowStockCount(productlist.countByStockQuantityLessThanEqual(5));
        stats.setOutOfStockCount(productlist.countByStockQuantityLessThanEqual(0));
        stats.setTotalOrders(orderRepository.count());
        stats.setPendingOrders(orderRepository.countByStatus(CustomerOrder.OrderStatus.PENDING));

        double orderRevenue = orderRepository.findAll().stream()
                .filter(o -> o.getStatus() != CustomerOrder.OrderStatus.CANCELLED)
                .mapToDouble(CustomerOrder::getTotalAmount)
                .sum();
        stats.setTotalRevenue(orderRevenue);

        stats.setTotalBills(billRepository.count());
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1);
        stats.setSalesToday(billRepository.sumSalesBetween(startOfDay, endOfDay));
        stats.setEstimatedGrossProfit(billRepository.sumEstimatedProfit());
        return stats;
    }
}
