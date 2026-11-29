package com.sarvicollection.sarvicollection.Dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class OrderRequest {
    @NotBlank(message = "Full name is required")
    private String customerName;

    @NotBlank(message = "Email is required")
    @Email(message = "Valid email is required")
    private String customerEmail;

    @NotBlank(message = "Phone number is required")
    private String customerPhone;

    @NotBlank(message = "Shipping address is required")
    private String shippingAddress;

    @NotBlank(message = "City is required")
    private String city;

    private String state;

    @NotBlank(message = "Postal code is required")
    private String postalCode;

    private String country = "India";
    private String paymentMethod = "COD";
    private String notes;

    @NotEmpty(message = "Order must contain at least one item")
    @Valid
    private List<OrderItemInput> items = new ArrayList<>();

    @Data
    public static class OrderItemInput {
        @NotNull(message = "Product ID is required")
        private Long productId;
        private String size;
        private String colour;
        @Min(value = 1, message = "Quantity must be at least 1")
        private int quantity;
    }
}

