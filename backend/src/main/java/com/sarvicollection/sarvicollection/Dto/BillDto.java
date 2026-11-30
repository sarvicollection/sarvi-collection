package com.sarvicollection.sarvicollection.Dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
public class BillDto {
    private Long id;
    private String billNumber;
    private String customerName;
    private String customerPhone;
    private double subtotal;
    private double discountAmount;
    private double gstPercent;
    private double gstAmount;
    private double grandTotal;
    private double estimatedProfit;
    private String paymentMethod;
    private List<BillItemDto> items = new ArrayList<>();
    private LocalDateTime createdAt;

    @Data
    public static class BillItemDto {
        private Long id;
        private Long productId;
        private String productName;
        private String barcode;
        private String size;
        private String colour;
        private int quantity;
        private double unitPrice;
        private double lineTotal;
    }
}

