package com.sarvicollection.sarvicollection.Dto;

import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
public class CategoryDto implements Serializable {
    private Long id;
    private String name;
    private String slug;
    private String description;
    private String imageUrl;
    private boolean active;
    private Integer displayOrder;
    private Long collectionId;
    private String collectionName;
    private String collectionSlug;
    private long productCount;
    private List<SubcategoryDto> subcategories = new ArrayList<>();
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

