package com.sarvicollection.sarvicollection.Dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CategoryRequest {
    @NotBlank(message = "Category name is required")
    private String name;
    private String slug;
    private String description;
    private String imageUrl;
    private Boolean active = true;
    private Integer displayOrder = 0;
    private Long collectionId;
}

