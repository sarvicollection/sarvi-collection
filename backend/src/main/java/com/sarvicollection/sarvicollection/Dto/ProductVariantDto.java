package com.sarvicollection.sarvicollection.Dto;

import lombok.Data;
import java.io.Serializable;

@Data
public class ProductVariantDto implements Serializable {
    private Long id;
    private String size;
    private String colour;
    private String colourHex;
    private Integer stockQuantity;
    private String sku;
    private String barcode;
}

