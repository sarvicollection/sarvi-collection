package com.sarvicollection.sarvicollection.Dto;

import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
public class ProductDto implements Serializable {
    private Long id;
    private String name;
    private String description;
    private Long collectionId;
    private String collectionName;
    private String collectionSlug;
    private Long categoryId;
    private String categoryName;
    private String categorySlug;
    private Long subcategoryId;
    private String subcategoryName;
    private String subcategorySlug;
    private String barcode;
    private Double purchasePrice;
    private double price;
    private Double discountPrice;
    private String brand;
    private Integer stockQuantity;
    private boolean active;
    private List<ProductImageDto> images = new ArrayList<>();
    private List<ProductVariantDto> variants = new ArrayList<>();
    private List<String> availableSizes = new ArrayList<>();
    private List<String> availableColours = new ArrayList<>();
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

