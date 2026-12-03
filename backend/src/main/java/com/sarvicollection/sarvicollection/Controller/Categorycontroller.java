package com.sarvicollection.sarvicollection.Controller;

import com.sarvicollection.sarvicollection.Dto.CategoryDto;
import com.sarvicollection.sarvicollection.Dto.CategoryRequest;
import com.sarvicollection.sarvicollection.Models.Category;
import com.sarvicollection.sarvicollection.Service.Categoryservice;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class Categorycontroller {

    private final Categoryservice categoryservice;

    // Public Guest Endpoints
    @GetMapping("/api/categories")
    public ResponseEntity<List<CategoryDto>> getActiveCategories() {
        return ResponseEntity.ok(categoryservice.getActiveCategories());
    }

    @GetMapping("/api/categories/{id}")
    public ResponseEntity<CategoryDto> getCategoryById(@PathVariable Long id) {
        return ResponseEntity.ok(categoryservice.getCategoryById(id));
    }

    @GetMapping("/api/categories/slug/{slug}")
    public ResponseEntity<CategoryDto> getCategoryBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(categoryservice.getCategoryBySlug(slug));
    }

    // Admin Endpoints
    @GetMapping("/api/admin/categories")
    public ResponseEntity<List<CategoryDto>> getAllCategoriesAdmin() {
        return ResponseEntity.ok(categoryservice.getAllCategoriesAdmin());
    }

    @PostMapping("/api/admin/categories")
    public ResponseEntity<CategoryDto> createCategory(@Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(categoryservice.createCategory(request));
    }

    @PutMapping("/api/admin/categories/{id}")
    public ResponseEntity<CategoryDto> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.ok(categoryservice.updateCategory(id, request));
    }

    @DeleteMapping("/api/admin/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        categoryservice.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/api/admin/categories/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CategoryDto> uploadCategoryImage(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(categoryservice.uploadImage(id, file));
    }

    @GetMapping("/api/categories/image/{id}")
    public ResponseEntity<byte[]> getCategoryImage(@PathVariable Long id) {
        Category cat = categoryservice.findEntityById(id);
        if (cat.getCategory() == null) {
            return ResponseEntity.notFound().build();
        }
        MediaType mediaType = MediaType.IMAGE_JPEG;
        if (cat.getImageContentType() != null) {
            try {
                mediaType = MediaType.parseMediaType(cat.getImageContentType());
            } catch (Exception ignored) {}
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=604800, immutable")
                .contentType(mediaType)
                .body(cat.getCategory());
    }
}
