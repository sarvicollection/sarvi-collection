package com.sarvicollection.sarvicollection.Dto;

import lombok.Data;

@Data
public class DashboardStatsDto {
    private long totalProducts;
    private long activeProducts;
    private long totalStockUnits;
    private long totalCategories;
    private long totalSubcategories;
    private long totalCollections;
    private long lowStockCount;
    private long outOfStockCount;
    private long totalOrders;
    private long pendingOrders;
    private double totalRevenue;
    private long totalBills;
    private double salesToday;
    private double estimatedGrossProfit;
}

