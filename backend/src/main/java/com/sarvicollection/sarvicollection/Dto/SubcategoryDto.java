package com.sarvicollection.sarvicollection.Dto;

import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
public class SubcategoryDto implements Serializable {
    private Long id;
    private String name;
    private String slug;
    private String description;
    private String imageUrl;
    private boolean active;
    private Integer displayOrder;
    private Long categoryId;
    private String categoryName;
    private String categorySlug;
    private long productCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

