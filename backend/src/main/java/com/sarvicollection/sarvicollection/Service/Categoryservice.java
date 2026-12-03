package com.sarvicollection.sarvicollection.Service;

import com.sarvicollection.sarvicollection.Dto.CategoryDto;
import com.sarvicollection.sarvicollection.Dto.CategoryRequest;
import com.sarvicollection.sarvicollection.Dto.SubcategoryDto;
import com.sarvicollection.sarvicollection.Exception.BadRequestException;
import com.sarvicollection.sarvicollection.Exception.ResourceNotFoundException;
import com.sarvicollection.sarvicollection.Models.Category;
import com.sarvicollection.sarvicollection.Models.StoreCollection;
import com.sarvicollection.sarvicollection.Models.Subcategory;
import com.sarvicollection.sarvicollection.Repository.Categorybase;
import com.sarvicollection.sarvicollection.Repository.Productlist;
import com.sarvicollection.sarvicollection.Repository.StoreCollectionRepository;
import com.sarvicollection.sarvicollection.Repository.SubcategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.*;

@Service
@RequiredArgsConstructor
public class Categoryservice {

    private final Categorybase categorybase;
    private final SubcategoryRepository subcategoryRepository;
    private final Productlist productlist;
    private final StoreCollectionRepository collectionRepository;
    private final CacheInvalidationService cacheInvalidationService;

    public List<Category> getallcategory() {
        return categorybase.findAll();
    }

    public Category saveCategory(Category category) {
        return categorybase.save(category);
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "categories", key = "'active'")
    public List<CategoryDto> getActiveCategories() {
        return buildDtosFromSummaries(categorybase.findActiveSummaries(), true, Map.of());
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> getAllCategoriesAdmin() {
        Map<Long, Integer> counts = new HashMap<>();
        for (Productlist.CategoryProductCount row : productlist.countProductsByCategory()) {
            counts.put(row.getCategoryId(), (int) row.getProductCount());
        }
        return buildDtosFromSummaries(categorybase.findAllSummaries(), false, counts);
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "categories", key = "'id:' + #id")
    public CategoryDto getCategoryById(Long id) {
        Category category = findEntityById(id);
        return toDto(category, false);
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "categories", key = "'slug:' + #slug.toLowerCase()")
    public CategoryDto getCategoryBySlug(String slug) {
        Categorybase.CategorySummary summary = categorybase.findSummaryBySlugIgnoreCase(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + slug));
        return buildDtosFromSummaries(List.of(summary), true, Map.of()).get(0);
    }

    private List<CategoryDto> buildDtosFromSummaries(
            List<Categorybase.CategorySummary> summaries,
            boolean activeSubcategoriesOnly,
            Map<Long, Integer> productCountsByCategoryId) {
        if (summaries.isEmpty()) {
            return List.of();
        }
        List<Long> categoryIds = summaries.stream().map(Categorybase.CategorySummary::getId).toList();
        Map<Long, List<SubcategoryDto>> subsByCatId = new HashMap<>();
        for (SubcategoryRepository.SubcategorySummary sub : subcategoryRepository.findSummariesByCategoryIds(categoryIds, activeSubcategoriesOnly)) {
            subsByCatId.computeIfAbsent(sub.getCategoryId(), k -> new ArrayList<>())
                    .add(SubcategoryService.toDto(sub));
        }

        List<CategoryDto> result = new ArrayList<>(summaries.size());
        for (Categorybase.CategorySummary summary : summaries) {
            CategoryDto dto = new CategoryDto();
            dto.setId(summary.getId());
            dto.setName(summary.getName() != null ? summary.getName() : summary.getProductname());
            dto.setSlug(summary.getSlug());
            dto.setDescription(summary.getDescription());
            dto.setImageUrl(summary.getImageUrl());
            dto.setActive(summary.isActive());
            dto.setDisplayOrder(summary.getDisplayOrder());
            dto.setCollectionId(summary.getCollectionId());
            dto.setCollectionName(summary.getCollectionName());
            dto.setCollectionSlug(summary.getCollectionSlug());
            dto.setProductCount(productCountsByCategoryId.getOrDefault(summary.getId(), 0));
            dto.setCreatedAt(summary.getCreatedAt());
            dto.setUpdatedAt(summary.getUpdatedAt());
            dto.setSubcategories(subsByCatId.getOrDefault(summary.getId(), List.of()));
            result.add(dto);
        }
        return result;
    }

    @Transactional
    public CategoryDto createCategory(CategoryRequest request) {
        String trimmedName = request.getName().trim();
        if (categorybase.existsByNameIgnoreCase(trimmedName)) {
            throw new BadRequestException("Category already exists: " + trimmedName);
        }

        Category category = new Category();
        category.setName(trimmedName);
        category.setProductname(trimmedName);
        String slug = (request.getSlug() != null && !request.getSlug().isBlank())
                ? Category.toSlug(request.getSlug())
                : Category.toSlug(trimmedName);
        if (categorybase.existsBySlugIgnoreCase(slug)) {
            throw new BadRequestException("Category slug already exists: " + slug);
        }
        category.setSlug(slug);
        category.setDescription(request.getDescription());
        category.setImageUrl(request.getImageUrl());
        category.setActive(request.getActive() == null || request.getActive());
        category.setDisplayOrder(request.getDisplayOrder() != null ? request.getDisplayOrder() : 0);
        if (request.getCollectionId() != null) {
            StoreCollection col = collectionRepository.findById(request.getCollectionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Collection not found with id: " + request.getCollectionId()));
            category.setCollection(col);
        }

        CategoryDto dto = toDto(categorybase.save(category), false);
        cacheInvalidationService.markChangedAfterCommit("categories", "collections", "products");
        return dto;
    }

    @Transactional
    public CategoryDto updateCategory(Long id, CategoryRequest request) {
        Category category = findEntityById(id);
        String trimmedName = request.getName().trim();

        categorybase.findByNameIgnoreCase(trimmedName)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new BadRequestException("Category already exists: " + trimmedName);
                });

        category.setName(trimmedName);
        category.setProductname(trimmedName);

        if (request.getSlug() != null && !request.getSlug().isBlank()) {
            String newSlug = Category.toSlug(request.getSlug());
            categorybase.findBySlugIgnoreCase(newSlug)
                    .filter(existing -> !existing.getId().equals(id))
                    .ifPresent(existing -> {
                        throw new BadRequestException("Category slug already exists: " + newSlug);
                    });
            category.setSlug(newSlug);
        } else {
            category.setSlug(Category.toSlug(trimmedName));
        }

        category.setDescription(request.getDescription());
        category.setImageUrl(request.getImageUrl());
        if (request.getActive() != null) {
            category.setActive(request.getActive());
        }
        if (request.getDisplayOrder() != null) {
            category.setDisplayOrder(request.getDisplayOrder());
        }
        if (request.getCollectionId() != null) {
            StoreCollection col = collectionRepository.findById(request.getCollectionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Collection not found with id: " + request.getCollectionId()));
            category.setCollection(col);
        } else {
            category.setCollection(null);
        }

        CategoryDto dto = toDto(categorybase.save(category), false);
        cacheInvalidationService.markChangedAfterCommit("categories", "collections", "products");
        return dto;
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category category = findEntityById(id);
        if (category.getProducts() != null && !category.getProducts().isEmpty()) {
            throw new BadRequestException("Cannot delete category with existing products. Reassign or delete products first.");
        }
        categorybase.delete(category);
        cacheInvalidationService.markChangedAfterCommit("categories", "collections", "products");
    }

    @Transactional
    public CategoryDto uploadImage(Long id, MultipartFile file) {
        Category category = findEntityById(id);
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Image file is required");
        }
        try {
            category.setCategory(file.getBytes());
            category.setImageContentType(file.getContentType() != null ? file.getContentType() : "image/jpeg");
            category.setImageUrl("/api/categories/image/" + category.getId() + "?t=" + System.currentTimeMillis());
            CategoryDto dto = toDto(categorybase.save(category), false);
            cacheInvalidationService.markChangedAfterCommit("categories", "collections", "products");
            return dto;
        } catch (IOException e) {
            throw new BadRequestException("Failed to read uploaded image");
        }
    }

    public Category findEntityById(Long id) {
        return categorybase.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
    }

    public CategoryDto toDto(Category category, boolean activeSubcategoriesOnly) {
        CategoryDto dto = new CategoryDto();
        dto.setId(category.getId());
        dto.setName(category.getName() != null ? category.getName() : category.getProductname());
        dto.setSlug(category.getSlug());
        dto.setDescription(category.getDescription());
        dto.setImageUrl(category.getImageUrl());
        dto.setActive(category.isActive());
        dto.setDisplayOrder(category.getDisplayOrder());
        if (category.getCollection() != null) {
            dto.setCollectionId(category.getCollection().getId());
            dto.setCollectionName(category.getCollection().getName());
            dto.setCollectionSlug(category.getCollection().getSlug());
        }
        // Avoid triggering N+1 lazy loads on products for public storefront listing
        dto.setProductCount(activeSubcategoriesOnly ? 0 : (category.getProducts() != null ? category.getProducts().size() : 0));
        dto.setCreatedAt(category.getCreatedAt());
        dto.setUpdatedAt(category.getUpdatedAt());

        if (category.getSubcategories() != null) {
            List<SubcategoryDto> subDtos = category.getSubcategories().stream()
                    .filter(sub -> !activeSubcategoriesOnly || sub.isActive())
                    .sorted(Comparator.comparing(Subcategory::getDisplayOrder, Comparator.nullsLast(Comparator.naturalOrder()))
                            .thenComparing(Subcategory::getName, Comparator.nullsLast(String::compareToIgnoreCase)))
                    .map(SubcategoryService::toDto)
                    .toList();
            dto.setSubcategories(subDtos);
        }
        return dto;
    }
}
