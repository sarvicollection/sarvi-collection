package com.sarvicollection.sarvicollection.Dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CollectionRequest {
    @NotBlank(message = "Collection name is required")
    private String name;
    private String slug;
    private String description;
    private String imageUrl;
    private Integer displayOrder = 0;
    private Boolean active = true;
}

