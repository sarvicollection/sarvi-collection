package com.sarvicollection.sarvicollection.Dto;

import lombok.Data;
import java.io.Serializable;

@Data
public class ProductImageDto implements Serializable {
    private Long id;
    private String imageUrl;
    private String altText;
    private boolean primaryImage;
    private Integer displayOrder;
}

