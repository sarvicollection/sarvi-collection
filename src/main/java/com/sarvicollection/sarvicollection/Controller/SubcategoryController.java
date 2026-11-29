package com.sarvicollection.sarvicollection.Controller;

import com.sarvicollection.sarvicollection.Dto.SubcategoryDto;
import com.sarvicollection.sarvicollection.Dto.SubcategoryRequest;
import com.sarvicollection.sarvicollection.Service.SubcategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class SubcategoryController {

    private final SubcategoryService subcategoryService;

    // Public Guest Endpoints
    @GetMapping("/api/subcategories")
    public ResponseEntity<List<SubcategoryDto>> getActiveSubcategories(
            @RequestParam(required = false) Long categoryId) {
        return ResponseEntity.ok(subcategoryService.getActiveSubcategories(categoryId));
    }

    @GetMapping("/api/subcategories/slug/{slug}")
    public ResponseEntity<SubcategoryDto> getSubcategoryBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(subcategoryService.getSubcategoryBySlug(slug));
    }

    // Admin Endpoints
    @GetMapping("/api/admin/subcategories")
    public ResponseEntity<List<SubcategoryDto>> getAllSubcategoriesAdmin(
            @RequestParam(required = false) Long categoryId) {
        return ResponseEntity.ok(subcategoryService.getAllSubcategoriesAdmin(categoryId));
    }

    @PostMapping("/api/admin/subcategories")
    public ResponseEntity<SubcategoryDto> createSubcategory(@Valid @RequestBody SubcategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(subcategoryService.createSubcategory(request));
    }

    @PutMapping("/api/admin/subcategories/{id}")
    public ResponseEntity<SubcategoryDto> updateSubcategory(
            @PathVariable Long id,
            @Valid @RequestBody SubcategoryRequest request) {
        return ResponseEntity.ok(subcategoryService.updateSubcategory(id, request));
    }

    @DeleteMapping("/api/admin/subcategories/{id}")
    public ResponseEntity<Void> deleteSubcategory(@PathVariable Long id) {
        subcategoryService.deleteSubcategory(id);
        return ResponseEntity.noContent().build();
    }
}

