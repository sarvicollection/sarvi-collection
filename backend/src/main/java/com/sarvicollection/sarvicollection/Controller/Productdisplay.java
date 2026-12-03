package com.sarvicollection.sarvicollection.Controller;

import com.sarvicollection.sarvicollection.Dto.ProductDto;
import com.sarvicollection.sarvicollection.Dto.ProductImageDto;
import com.sarvicollection.sarvicollection.Dto.ProductRequest;
import com.sarvicollection.sarvicollection.Models.ProductImage;
import com.sarvicollection.sarvicollection.Service.Productservice;
import jakarta.validation.Valid;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class Productdisplay {

    private final Productservice productservice;

    // Public Guest Endpoints
    @GetMapping("/api/products")
    public ResponseEntity<List<ProductDto>> getProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String categorySlug,
            @RequestParam(required = false) Long subcategoryId,
            @RequestParam(required = false) String subcategorySlug,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) String size,
            @RequestParam(required = false) String colour,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false, defaultValue = "newest") String sort,
            @RequestParam(required = false) Integer limit) {
        return ResponseEntity.ok(productservice.searchProducts(
                search, categoryId, categorySlug, subcategoryId, subcategorySlug,
                minPrice, maxPrice, size, colour, brand, sort, true, limit));
    }

    @GetMapping("/api/products/{id}")
    public ResponseEntity<ProductDto> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(productservice.getProductById(id));
    }

    @GetMapping("/api/products/filters")
    public ResponseEntity<Map<String, Object>> getFiltersMetadata() {
        return ResponseEntity.ok(productservice.getFilterMetadata());
    }

    @GetMapping("/api/images/{imageId}")
    public ResponseEntity<byte[]> getProductImage(@PathVariable Long imageId) {
        ProductImage img = productservice.getImageEntity(imageId);
        if (img.getImageData() == null) {
            return ResponseEntity.notFound().build();
        }
        MediaType mediaType = MediaType.IMAGE_JPEG;
        if (img.getContentType() != null) {
            try {
                mediaType = MediaType.parseMediaType(img.getContentType());
            } catch (Exception ignored) {}
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=604800, immutable")
                .contentType(mediaType)
                .body(img.getImageData());
    }

    // Admin Endpoints
    @GetMapping("/api/admin/products")
    public ResponseEntity<List<ProductDto>> getAdminProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long subcategoryId,
            @RequestParam(required = false, defaultValue = "newest") String sort) {
        return ResponseEntity.ok(productservice.searchProducts(
                search, categoryId, null, subcategoryId, null,
                null, null, null, null, null, sort, false));
    }

    @GetMapping("/api/admin/products/barcode/{barcode}")
    public ResponseEntity<ProductDto> getProductByBarcode(@PathVariable String barcode) {
        return ResponseEntity.ok(productservice.getProductByBarcode(barcode));
    }

    @PostMapping("/api/admin/products")
    public ResponseEntity<ProductDto> createProduct(@Valid @RequestBody ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productservice.createProduct(request));
    }

    @PutMapping("/api/admin/products/{id}")
    public ResponseEntity<ProductDto> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequest request) {
        return ResponseEntity.ok(productservice.updateProduct(id, request));
    }

    @DeleteMapping("/api/admin/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productservice.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/api/admin/products/{id}/inventory")
    public ResponseEntity<ProductDto> updateInventory(
            @PathVariable Long id,
            @RequestBody InventoryUpdateRequest request) {
        return ResponseEntity.ok(productservice.updateInventory(id, request.getStockQuantity(), request.getVariants()));
    }

    @PostMapping(value = "/api/admin/products/{id}/images/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<List<ProductImageDto>> uploadImages(
            @PathVariable Long id,
            @RequestParam("files") List<MultipartFile> files) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productservice.uploadProductImages(id, files));
    }

    @DeleteMapping("/api/admin/images/{imageId}")
    public ResponseEntity<Void> deleteImage(@PathVariable Long imageId) {
        productservice.deleteProductImage(imageId);
        return ResponseEntity.noContent().build();
    }

    @Data
    public static class InventoryUpdateRequest {
        private Integer stockQuantity;
        private List<ProductRequest.VariantInput> variants;
    }
}
