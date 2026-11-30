package com.sarvicollection.sarvicollection.Dto;

import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
public class CollectionDto implements Serializable {
    private Long id;
    private String name;
    private String slug;
    private String description;
    private String imageUrl;
    private Integer displayOrder;
    private boolean active;
    private long categoryCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

