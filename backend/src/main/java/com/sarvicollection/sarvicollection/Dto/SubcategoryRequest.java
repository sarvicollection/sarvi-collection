package com.sarvicollection.sarvicollection.Dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SubcategoryRequest {
    @NotBlank(message = "Subcategory name is required")
    private String name;
    private String slug;
    private String description;
    private String imageUrl;
    private Boolean active = true;
    private Integer displayOrder = 0;
    @NotNull(message = "Parent category ID is required")
    private Long categoryId;
}

