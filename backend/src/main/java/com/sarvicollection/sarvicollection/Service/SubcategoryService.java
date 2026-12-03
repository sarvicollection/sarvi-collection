package com.sarvicollection.sarvicollection.Service;

import com.sarvicollection.sarvicollection.Dto.SubcategoryDto;
import com.sarvicollection.sarvicollection.Dto.SubcategoryRequest;
import com.sarvicollection.sarvicollection.Exception.BadRequestException;
import com.sarvicollection.sarvicollection.Exception.ResourceNotFoundException;
import com.sarvicollection.sarvicollection.Models.Category;
import com.sarvicollection.sarvicollection.Models.Subcategory;
import com.sarvicollection.sarvicollection.Repository.Categorybase;
import com.sarvicollection.sarvicollection.Repository.SubcategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SubcategoryService {

    private final SubcategoryRepository subcategoryRepository;
    private final Categorybase categorybase;
    private final CacheInvalidationService cacheInvalidationService;

    @Transactional(readOnly = true)
    @Cacheable(value = "subcategories", key = "#categoryId != null ? 'cat:' + #categoryId : 'all'")
    public List<SubcategoryDto> getActiveSubcategories(Long categoryId) {
        return subcategoryRepository.findSummaries(categoryId, true)
                .stream()
                .map(SubcategoryService::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<SubcategoryDto> getAllSubcategoriesAdmin(Long categoryId) {
        return subcategoryRepository.findSummaries(categoryId, false)
                .stream()
                .map(SubcategoryService::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "subcategories", key = "'slug:' + #slug.toLowerCase()")
    public SubcategoryDto getSubcategoryBySlug(String slug) {
        SubcategoryRepository.SubcategorySummary sub = subcategoryRepository.findSummaryBySlugIgnoreCase(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Subcategory not found: " + slug));
        return toDto(sub);
    }

    @Transactional(readOnly = true)
    public SubcategoryDto getSubcategoryById(Long id) {
        return toDto(findEntityById(id));
    }

    @Transactional
    public SubcategoryDto createSubcategory(SubcategoryRequest request) {
        Category category = categorybase.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        String trimmedName = request.getName().trim();
        if (subcategoryRepository.existsByNameIgnoreCaseAndCategoryId(trimmedName, category.getId())) {
            throw new BadRequestException("Subcategory '" + trimmedName + "' already exists in category '" + category.getName() + "'");
        }

        Subcategory sub = new Subcategory();
        sub.setName(trimmedName);
        String slug = (request.getSlug() != null && !request.getSlug().isBlank())
                ? Category.toSlug(request.getSlug())
                : category.getSlug() + "-" + Category.toSlug(trimmedName);
        if (subcategoryRepository.findBySlugIgnoreCase(slug).isPresent()) {
            slug = slug + "-" + System.currentTimeMillis() % 1000;
        }
        sub.setSlug(slug);
        sub.setDescription(request.getDescription());
        sub.setImageUrl(request.getImageUrl());
        sub.setActive(request.getActive() == null || request.getActive());
        sub.setDisplayOrder(request.getDisplayOrder() != null ? request.getDisplayOrder() : 0);
        sub.setCategory(category);

        SubcategoryDto dto = toDto(subcategoryRepository.save(sub));
        cacheInvalidationService.markChangedAfterCommit("subcategories", "categories", "products");
        return dto;
    }

    @Transactional
    public SubcategoryDto updateSubcategory(Long id, SubcategoryRequest request) {
        Subcategory sub = findEntityById(id);
        Category category = categorybase.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        String trimmedName = request.getName().trim();
        sub.setName(trimmedName);
        sub.setCategory(category);

        if (request.getSlug() != null && !request.getSlug().isBlank()) {
            String newSlug = Category.toSlug(request.getSlug());
            subcategoryRepository.findBySlugIgnoreCase(newSlug)
                    .filter(existing -> !existing.getId().equals(id))
                    .ifPresent(existing -> {
                        throw new BadRequestException("Subcategory slug already exists: " + newSlug);
                    });
            sub.setSlug(newSlug);
        } else {
            sub.setSlug(category.getSlug() + "-" + Category.toSlug(trimmedName));
        }

        sub.setDescription(request.getDescription());
        sub.setImageUrl(request.getImageUrl());
        if (request.getActive() != null) {
            sub.setActive(request.getActive());
        }
        if (request.getDisplayOrder() != null) {
            sub.setDisplayOrder(request.getDisplayOrder());
        }

        SubcategoryDto dto = toDto(subcategoryRepository.save(sub));
        cacheInvalidationService.markChangedAfterCommit("subcategories", "categories", "products");
        return dto;
    }

    @Transactional
    public void deleteSubcategory(Long id) {
        Subcategory sub = findEntityById(id);
        if (sub.getProducts() != null && !sub.getProducts().isEmpty()) {
            throw new BadRequestException("Cannot delete subcategory with existing products. Reassign or delete products first.");
        }
        subcategoryRepository.delete(sub);
        cacheInvalidationService.markChangedAfterCommit("subcategories", "categories", "products");
    }

    public Subcategory findEntityById(Long id) {
        return subcategoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subcategory not found with id: " + id));
    }

    public static SubcategoryDto toDto(SubcategoryRepository.SubcategorySummary sub) {
        SubcategoryDto dto = new SubcategoryDto();
        dto.setId(sub.getId());
        dto.setName(sub.getName());
        dto.setSlug(sub.getSlug());
        dto.setDescription(sub.getDescription());
        dto.setImageUrl(sub.getImageUrl());
        dto.setActive(sub.isActive());
        dto.setDisplayOrder(sub.getDisplayOrder());
        dto.setProductCount(0);
        dto.setCategoryId(sub.getCategoryId());
        dto.setCategoryName(sub.getCategoryName() != null ? sub.getCategoryName() : sub.getCategoryProductname());
        dto.setCategorySlug(sub.getCategorySlug());
        dto.setCreatedAt(sub.getCreatedAt());
        dto.setUpdatedAt(sub.getUpdatedAt());
        return dto;
    }

    public static SubcategoryDto toDto(Subcategory sub) {
        SubcategoryDto dto = new SubcategoryDto();
        dto.setId(sub.getId());
        dto.setName(sub.getName());
        dto.setSlug(sub.getSlug());
        dto.setDescription(sub.getDescription());
        dto.setImageUrl(sub.getImageUrl());
        dto.setActive(sub.isActive());
        dto.setDisplayOrder(sub.getDisplayOrder());
        dto.setProductCount(0);
        if (sub.getCategory() != null) {
            dto.setCategoryId(sub.getCategory().getId());
            dto.setCategoryName(sub.getCategory().getName() != null ? sub.getCategory().getName() : sub.getCategory().getProductname());
            dto.setCategorySlug(sub.getCategory().getSlug());
        }
        dto.setCreatedAt(sub.getCreatedAt());
        dto.setUpdatedAt(sub.getUpdatedAt());
        return dto;
    }
}

