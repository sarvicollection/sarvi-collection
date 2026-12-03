package com.sarvicollection.sarvicollection.Service;

import com.sarvicollection.sarvicollection.Dto.CollectionDto;
import com.sarvicollection.sarvicollection.Dto.CollectionRequest;
import com.sarvicollection.sarvicollection.Exception.BadRequestException;
import com.sarvicollection.sarvicollection.Exception.ResourceNotFoundException;
import com.sarvicollection.sarvicollection.Models.Category;
import com.sarvicollection.sarvicollection.Models.StoreCollection;
import com.sarvicollection.sarvicollection.Repository.StoreCollectionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StoreCollectionService {

    private final StoreCollectionRepository collectionRepository;
    private final CacheInvalidationService cacheInvalidationService;

    @Transactional(readOnly = true)
    @Cacheable(value = "collections", key = "'active'")
    public List<CollectionDto> getActiveCollections() {
        return collectionRepository.findActiveSummaries()
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CollectionDto> getAllCollectionsAdmin() {
        return collectionRepository.findAllSummaries()
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public CollectionDto createCollection(CollectionRequest request) {
        String name = request.getName().trim();
        if (collectionRepository.existsByNameIgnoreCase(name)) {
            throw new BadRequestException("Collection already exists: " + name);
        }
        StoreCollection col = new StoreCollection();
        col.setName(name);
        String slug = (request.getSlug() != null && !request.getSlug().isBlank())
                ? Category.toSlug(request.getSlug())
                : Category.toSlug(name);
        col.setSlug(slug);
        col.setDescription(request.getDescription());
        col.setImageUrl(request.getImageUrl());
        col.setDisplayOrder(request.getDisplayOrder() != null ? request.getDisplayOrder() : 0);
        col.setActive(request.getActive() == null || request.getActive());
        CollectionDto dto = toDto(collectionRepository.save(col));
        cacheInvalidationService.markChangedAfterCommit("collections", "categories", "products");
        return dto;
    }

    @Transactional
    public CollectionDto updateCollection(Long id, CollectionRequest request) {
        StoreCollection col = collectionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Collection not found with id: " + id));
        String name = request.getName().trim();
        collectionRepository.findByNameIgnoreCase(name)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new BadRequestException("Collection already exists: " + name);
                });
        col.setName(name);
        col.setSlug((request.getSlug() != null && !request.getSlug().isBlank())
                ? Category.toSlug(request.getSlug())
                : Category.toSlug(name));
        col.setDescription(request.getDescription());
        if (request.getImageUrl() != null) col.setImageUrl(request.getImageUrl());
        if (request.getDisplayOrder() != null) col.setDisplayOrder(request.getDisplayOrder());
        if (request.getActive() != null) col.setActive(request.getActive());
        CollectionDto dto = toDto(collectionRepository.save(col));
        cacheInvalidationService.markChangedAfterCommit("collections", "categories", "products");
        return dto;
    }

    @Transactional
    public void deleteCollection(Long id) {
        StoreCollection col = collectionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Collection not found with id: " + id));
        if (col.getCategories() != null && !col.getCategories().isEmpty()) {
            throw new BadRequestException("Cannot delete collection with linked categories. Reassign categories first.");
        }
        collectionRepository.delete(col);
        cacheInvalidationService.markChangedAfterCommit("collections", "categories", "products");
    }

    @Transactional
    public CollectionDto uploadImage(Long id, MultipartFile file) {
        StoreCollection col = collectionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Collection not found with id: " + id));
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Image file is required");
        }
        try {
            col.setImageData(file.getBytes());
            col.setImageContentType(file.getContentType() != null ? file.getContentType() : "image/jpeg");
            col.setImageUrl("/api/collections/image/" + col.getId() + "?t=" + System.currentTimeMillis());
            CollectionDto dto = toDto(collectionRepository.save(col));
            cacheInvalidationService.markChangedAfterCommit("collections", "categories", "products");
            return dto;
        } catch (IOException e) {
            throw new BadRequestException("Failed to read uploaded image");
        }
    }

    @Transactional(readOnly = true)
    public StoreCollection getEntityById(Long id) {
        return collectionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Collection not found with id: " + id));
    }

    private CollectionDto toDto(StoreCollectionRepository.CollectionSummary col) {
        CollectionDto dto = new CollectionDto();
        dto.setId(col.getId());
        dto.setName(col.getName());
        dto.setSlug(col.getSlug());
        dto.setDescription(col.getDescription());
        dto.setImageUrl(col.getImageUrl());
        dto.setDisplayOrder(col.getDisplayOrder());
        dto.setActive(col.isActive());
        dto.setCategoryCount((int) col.getCategoryCount());
        dto.setCreatedAt(col.getCreatedAt());
        dto.setUpdatedAt(col.getUpdatedAt());
        return dto;
    }

    private CollectionDto toDto(StoreCollection col) {
        CollectionDto dto = new CollectionDto();
        dto.setId(col.getId());
        dto.setName(col.getName());
        dto.setSlug(col.getSlug());
        dto.setDescription(col.getDescription());
        dto.setImageUrl(col.getImageUrl());
        dto.setDisplayOrder(col.getDisplayOrder());
        dto.setActive(col.isActive());
        dto.setCategoryCount(col.getCategories() != null ? col.getCategories().size() : 0);
        dto.setCreatedAt(col.getCreatedAt());
        dto.setUpdatedAt(col.getUpdatedAt());
        return dto;
    }
}

