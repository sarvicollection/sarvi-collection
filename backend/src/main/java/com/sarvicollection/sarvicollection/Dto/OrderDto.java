package com.sarvicollection.sarvicollection.Dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
public class OrderDto {
    private Long id;
    private String orderNumber;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private String shippingAddress;
    private String city;
    private String state;
    private String postalCode;
    private String country;
    private String paymentMethod;
    private String status;
    private double totalAmount;
    private String notes;
    private List<OrderItemDto> items = new ArrayList<>();
    private LocalDateTime createdAt;

    @Data
    public static class OrderItemDto {
        private Long id;
        private Long productId;
        private String productName;
        private String size;
        private String colour;
        private int quantity;
        private double unitPrice;
        private double lineTotal;
    }
}

