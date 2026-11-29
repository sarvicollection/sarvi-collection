package com.sarvicollection.sarvicollection.Dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class BillRequest {
    private String customerName;
    private String customerPhone;
    private double discountAmount = 0.0;
    private double gstPercent = 0.0;
    private String paymentMethod = "CASH";

    @NotEmpty(message = "Bill must have at least one item")
    @Valid
    private List<BillItemInput> items = new ArrayList<>();

    @Data
    public static class BillItemInput {
        @NotNull(message = "Product ID is required")
        private Long productId;
        private String size;
        private String colour;
        @Min(value = 1, message = "Quantity must be at least 1")
        private int quantity;
    }
}

