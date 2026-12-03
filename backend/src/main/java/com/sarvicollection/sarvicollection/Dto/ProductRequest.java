package com.sarvicollection.sarvicollection.Dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class ProductRequest {
    @NotBlank(message = "Product name is required")
    private String name;

    private String description;

    private Long collectionId;

    @NotNull(message = "Category ID is required")
    private Long categoryId;

    private Long subcategoryId;

    private String barcode;

    private Double purchasePrice = 0.0;

    @Min(value = 0, message = "Price must be non-negative")
    private double price;

    @Min(value = 0, message = "Discount amount must be non-negative")
    private Double discountPrice;

    private String brand;

    @Min(value = 0, message = "Stock quantity must be non-negative")
    private Integer stockQuantity = 0;

    private Boolean active = true;

    private List<ImageInput> images = new ArrayList<>();
    private List<VariantInput> variants = new ArrayList<>();

    @Data
    public static class ImageInput {
        private Long id;
        private String imageUrl;
        private String altText;
        private Boolean primaryImage = false;
        private Integer displayOrder = 0;
    }

    @Data
    public static class VariantInput {
        private Long id;
        private String size;
        private String colour;
        private String colourHex;
        private Integer stockQuantity = 0;
        private String sku;
        private String barcode;
    }
}

