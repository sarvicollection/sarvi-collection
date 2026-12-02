package com.sarvicollection.sarvicollection.Service;

import com.sarvicollection.sarvicollection.Dto.ProductDto;
import com.sarvicollection.sarvicollection.Dto.ProductImageDto;
import com.sarvicollection.sarvicollection.Dto.ProductRequest;
import com.sarvicollection.sarvicollection.Dto.ProductVariantDto;
import com.sarvicollection.sarvicollection.Exception.BadRequestException;
import com.sarvicollection.sarvicollection.Exception.ResourceNotFoundException;
import com.sarvicollection.sarvicollection.Models.*;
import com.sarvicollection.sarvicollection.Repository.*;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.*;

@Service
@RequiredArgsConstructor
public class Productservice {

    private final Productlist productlist;
    private final StoreCollectionRepository collectionRepository;
    private final Categorybase categorybase;
    private final SubcategoryRepository subcategoryRepository;
    private final ProductImageRepository productImageRepository;
    private final ProductVariantRepository productVariantRepository;
    private final CustomerOrderRepository customerOrderRepository;
    private final BillRepository billRepository;
    private final CacheInvalidationService cacheInvalidationService;

    public List<Productbase> getallproduct() {
        return productlist.findAll();
    }

    @Transactional(readOnly = true)
    @Cacheable(
            value = "products_list",
            condition = "#activeOnly",
            key = "T(String).format('%s|%s|%s|%s|%s|%s|%s|%s|%s|%s|%s', #search, #categoryId, #categorySlug, #subcategoryId, #subcategorySlug, #minPrice, #maxPrice, #size, #colour, #brand, #sortBy)"
    )
    public List<ProductDto> searchProducts(
            String search,
            Long categoryId,
            String categorySlug,
            Long subcategoryId,
            String subcategorySlug,
            Double minPrice,
            Double maxPrice,
            String size,
            String colour,
            String brand,
            String sortBy,
            boolean activeOnly
    ) {
        Specification<Productbase> spec = (root, query, cb) -> {
            if (query != null) {
                query.distinct(true);
            }
            List<Predicate> predicates = new ArrayList<>();

            if (activeOnly) {
                predicates.add(cb.isTrue(root.get("active")));
            }
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), pattern),
                        cb.like(cb.lower(cb.coalesce(root.get("brand"), "")), pattern),
                        cb.like(cb.lower(cb.coalesce(root.get("description"), "")), pattern)
                ));
            }
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }
            if (categorySlug != null && !categorySlug.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("category").get("slug")), categorySlug.trim().toLowerCase()));
            }
            if (subcategoryId != null) {
                predicates.add(cb.equal(root.get("subcategory").get("id"), subcategoryId));
            }
            if (subcategorySlug != null && !subcategorySlug.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("subcategory").get("slug")), subcategorySlug.trim().toLowerCase()));
            }
            if (brand != null && !brand.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("brand")), brand.trim().toLowerCase()));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(
                        cb.diff(root.get("price"), cb.coalesce(root.get("discountPrice"), 0.0)), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(
                        cb.diff(root.get("price"), cb.coalesce(root.get("discountPrice"), 0.0)), maxPrice));
            }
            if ((size != null && !size.isBlank()) || (colour != null && !colour.isBlank())) {
                Join<Productbase, ProductVariant> variantJoin = root.join("variants", JoinType.INNER);
                if (size != null && !size.isBlank()) {
                    predicates.add(cb.equal(cb.lower(variantJoin.get("size")), size.trim().toLowerCase()));
                }
                if (colour != null && !colour.isBlank()) {
                    predicates.add(cb.equal(cb.lower(variantJoin.get("colour")), colour.trim().toLowerCase()));
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort sort = switch (sortBy != null ? sortBy : "newest") {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "price");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "price");
            case "name_asc" -> Sort.by(Sort.Direction.ASC, "name");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };

        List<ProductDto> results = productlist.findAll(spec, sort).stream()
                .map(this::toDto)
                .toList();

        // Refine sort for discountPrice effective pricing when sorting by price
        if ("price_asc".equals(sortBy)) {
            return results.stream()
                    .sorted(Comparator.comparingDouble(p -> p.getPrice() - (p.getDiscountPrice() != null ? p.getDiscountPrice() : 0.0)))
                    .toList();
        }
        if ("price_desc".equals(sortBy)) {
            return results.stream()
                    .sorted(Comparator.comparingDouble((ProductDto p) -> p.getPrice() - (p.getDiscountPrice() != null ? p.getDiscountPrice() : 0.0)).reversed())
                    .toList();
        }
        return results;
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "product", key = "#id")
    public ProductDto getProductById(Long id) {
        Productbase product = findEntityById(id);
        return toDto(product);
    }

    @Transactional(readOnly = true)
    public ProductDto getProductByBarcode(String barcode) {
        Productbase product = productlist.findFirstByBarcodeIgnoreCase(barcode.trim())
                .orElseThrow(() -> new ResourceNotFoundException("No product found with barcode: " + barcode));
        return toDto(product);
    }

    @Transactional
    public ProductDto createProduct(ProductRequest request) {
        Productbase product = new Productbase();
        applyRequest(product, request);
        Productbase saved = productlist.save(product);
        cacheInvalidationService.markChangedAfterCommit("products");
        return toDto(saved);
    }

    @Transactional
    public ProductDto updateProduct(Long id, ProductRequest request) {
        Productbase product = findEntityById(id);
        applyRequest(product, request);
        Productbase saved = productlist.save(product);
        cacheInvalidationService.markChangedAfterCommit("products");
        return toDto(saved);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Productbase product = findEntityById(id);
        customerOrderRepository.detachProductFromOrderItems(id);
        billRepository.detachProductFromBillItems(id);
        productlist.delete(product);
        cacheInvalidationService.markChangedAfterCommit("products");
    }

    @Transactional
    public ProductDto updateInventory(Long id, Integer stockQuantity, List<ProductRequest.VariantInput> variants) {
        Productbase product = findEntityById(id);
        if (variants != null && !variants.isEmpty()) {
            product.getVariants().clear();
            int totalVariantStock = 0;
            for (ProductRequest.VariantInput v : variants) {
                ProductVariant variant = new ProductVariant();
                variant.setSize(v.getSize() != null ? v.getSize().trim() : null);
                variant.setColour(v.getColour() != null ? v.getColour().trim() : null);
                variant.setColourHex(v.getColourHex());
                int qty = v.getStockQuantity() != null ? Math.max(0, v.getStockQuantity()) : 0;
                variant.setStockQuantity(qty);
                variant.setSku(v.getSku());
                variant.setBarcode(v.getBarcode());
                variant.setProduct(product);
                product.getVariants().add(variant);
                totalVariantStock += qty;
            }
            product.setStockQuantity(totalVariantStock);
        } else if (stockQuantity != null) {
            product.setStockQuantity(Math.max(0, stockQuantity));
        }
        ProductDto dto = toDto(productlist.save(product));
        cacheInvalidationService.markChangedAfterCommit("products");
        return dto;
    }

    @Transactional
    public List<ProductImageDto> uploadProductImages(Long productId, List<MultipartFile> files) {
        Productbase product = findEntityById(productId);
        if (files == null || files.isEmpty()) {
            throw new BadRequestException("No files provided");
        }
        int order = product.getImages().size();
        boolean hasPrimary = product.getImages().stream().anyMatch(ProductImage::isPrimaryImage);

        List<ProductImageDto> uploaded = new ArrayList<>();
        for (MultipartFile file : files) {
            if (file.isEmpty()) continue;
            try {
                ProductImage img = new ProductImage();
                img.setImageData(file.getBytes());
                img.setContentType(file.getContentType() != null ? file.getContentType() : "image/jpeg");
                img.setAltText(product.getName());
                img.setDisplayOrder(order++);
                img.setPrimaryImage(!hasPrimary && uploaded.isEmpty());
                img.setProduct(product);
                ProductImage saved = productImageRepository.save(img);
                saved.setImageUrl("/api/images/" + saved.getId());
                saved = productImageRepository.save(saved);
                product.getImages().add(saved);
                uploaded.add(toImageDto(saved));
            } catch (IOException e) {
                throw new BadRequestException("Failed to read uploaded image: " + file.getOriginalFilename());
            }
        }
        cacheInvalidationService.markChangedAfterCommit("products");
        return uploaded;
    }

    @Transactional(readOnly = true)
    public ProductImage getImageEntity(Long imageId) {
        return productImageRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("Image not found with id: " + imageId));
    }

    @Transactional
    public void deleteProductImage(Long imageId) {
        ProductImage img = getImageEntity(imageId);
        productImageRepository.delete(img);
        cacheInvalidationService.markChangedAfterCommit("products");
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "product_filters", key = "'meta'")
    public Map<String, Object> getFilterMetadata() {
        Map<String, Object> meta = new LinkedHashMap<>();
        meta.put("sizes", productVariantRepository.findDistinctSizes());
        meta.put("colours", productVariantRepository.findDistinctColours());
        meta.put("brands", productlist.findDistinctActiveBrands());
        return meta;
    }

    public Productbase findEntityById(Long id) {
        return productlist.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    private void applyRequest(Productbase product, ProductRequest request) {
        Category category = categorybase.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        StoreCollection collection = null;
        if (request.getCollectionId() != null) {
            collection = collectionRepository.findById(request.getCollectionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Collection not found with id: " + request.getCollectionId()));
        } else if (category.getCollection() != null) {
            collection = category.getCollection();
        }

        Subcategory subcategory = null;
        if (request.getSubcategoryId() != null) {
            subcategory = subcategoryRepository.findById(request.getSubcategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Subcategory not found with id: " + request.getSubcategoryId()));
            if (!subcategory.getCategory().getId().equals(category.getId())) {
                throw new BadRequestException("Subcategory does not belong to the selected category");
            }
        }

        if (request.getDiscountPrice() != null && request.getDiscountPrice() > request.getPrice()) {
            throw new BadRequestException("Discount price cannot be greater than regular price");
        }

        product.setName(request.getName().trim());
        product.setDescription(request.getDescription());
        product.setCollection(collection);
        product.setCategory(category);
        product.setSubcategory(subcategory);
        product.setBarcode(request.getBarcode() != null && !request.getBarcode().isBlank() ? request.getBarcode().trim() : null);
        product.setPurchasePrice(request.getPurchasePrice() != null ? request.getPurchasePrice() : 0.0);
        product.setPrice(request.getPrice());
        product.setDiscountPrice(request.getDiscountPrice());
        product.setBrand(request.getBrand() != null ? request.getBrand().trim() : null);
        product.setActive(request.getActive() == null || request.getActive());

        // Sync URL-based images while preserving uploaded binary images if their id is kept
        if (request.getImages() != null) {
            Map<Long, ProductImage> existingById = new HashMap<>();
            for (ProductImage img : product.getImages()) {
                if (img.getId() != null) {
                    existingById.put(img.getId(), img);
                }
            }
            List<ProductImage> updatedImages = new ArrayList<>();
            int idx = 0;
            for (ProductRequest.ImageInput input : request.getImages()) {
                if (input.getId() != null && existingById.containsKey(input.getId())) {
                    ProductImage existing = existingById.get(input.getId());
                    existing.setAltText(input.getAltText());
                    existing.setPrimaryImage(Boolean.TRUE.equals(input.getPrimaryImage()));
                    existing.setDisplayOrder(input.getDisplayOrder() != null ? input.getDisplayOrder() : idx);
                    updatedImages.add(existing);
                } else if (input.getImageUrl() != null && !input.getImageUrl().isBlank()) {
                    ProductImage img = new ProductImage();
                    img.setImageUrl(input.getImageUrl().trim());
                    img.setAltText(input.getAltText() != null ? input.getAltText() : product.getName());
                    img.setPrimaryImage(Boolean.TRUE.equals(input.getPrimaryImage()));
                    img.setDisplayOrder(input.getDisplayOrder() != null ? input.getDisplayOrder() : idx);
                    img.setProduct(product);
                    updatedImages.add(img);
                }
                idx++;
            }
            product.getImages().clear();
            product.getImages().addAll(updatedImages);
        }

        // Sync variants
        if (request.getVariants() != null && !request.getVariants().isEmpty()) {
            product.getVariants().clear();
            int totalStock = 0;
            for (ProductRequest.VariantInput v : request.getVariants()) {
                if ((v.getSize() == null || v.getSize().isBlank()) && (v.getColour() == null || v.getColour().isBlank())) {
                    continue;
                }
                ProductVariant variant = new ProductVariant();
                variant.setSize(v.getSize() != null ? v.getSize().trim() : null);
                variant.setColour(v.getColour() != null ? v.getColour().trim() : null);
                variant.setColourHex(v.getColourHex());
                int qty = v.getStockQuantity() != null ? Math.max(0, v.getStockQuantity()) : 0;
                variant.setStockQuantity(qty);
                variant.setSku(v.getSku());
                variant.setBarcode(v.getBarcode());
                variant.setProduct(product);
                product.getVariants().add(variant);
                totalStock += qty;
            }
            product.setStockQuantity(totalStock > 0 || request.getStockQuantity() == null ? totalStock : request.getStockQuantity());
        } else {
            product.getVariants().clear();
            product.setStockQuantity(request.getStockQuantity() != null ? Math.max(0, request.getStockQuantity()) : 0);
        }
    }

    public ProductDto toDto(Productbase p) {
        ProductDto dto = new ProductDto();
        dto.setId(p.getId());
        dto.setName(p.getName());
        dto.setDescription(p.getDescription());
        dto.setBarcode(p.getBarcode());
        dto.setPurchasePrice(p.getPurchasePrice());
        dto.setPrice(p.getPrice());
        dto.setDiscountPrice(p.getDiscountPrice());
        dto.setBrand(p.getBrand());
        dto.setActive(p.isActive());
        dto.setCreatedAt(p.getCreatedAt());
        dto.setUpdatedAt(p.getUpdatedAt());

        if (p.getCollection() != null) {
            dto.setCollectionId(p.getCollection().getId());
            dto.setCollectionName(p.getCollection().getName());
            dto.setCollectionSlug(p.getCollection().getSlug());
        }
        if (p.getCategory() != null) {
            dto.setCategoryId(p.getCategory().getId());
            dto.setCategoryName(p.getCategory().getName() != null ? p.getCategory().getName() : p.getCategory().getProductname());
            dto.setCategorySlug(p.getCategory().getSlug());
        }
        if (p.getSubcategory() != null) {
            dto.setSubcategoryId(p.getSubcategory().getId());
            dto.setSubcategoryName(p.getSubcategory().getName());
            dto.setSubcategorySlug(p.getSubcategory().getSlug());
        }

        if (p.getImages() != null) {
            dto.setImages(p.getImages().stream().map(this::toImageDto).toList());
        }

        Set<String> sizes = new LinkedHashSet<>();
        Set<String> colours = new LinkedHashSet<>();
        int variantTotalStock = 0;

        if (p.getVariants() != null && !p.getVariants().isEmpty()) {
            List<ProductVariantDto> variantDtos = new ArrayList<>();
            for (ProductVariant v : p.getVariants()) {
                ProductVariantDto vDto = new ProductVariantDto();
                vDto.setId(v.getId());
                vDto.setSize(v.getSize());
                vDto.setColour(v.getColour());
                vDto.setColourHex(v.getColourHex());
                vDto.setStockQuantity(v.getStockQuantity());
                vDto.setSku(v.getSku());
                vDto.setBarcode(v.getBarcode());
                variantDtos.add(vDto);

                if (v.getSize() != null && !v.getSize().isBlank()) sizes.add(v.getSize());
                if (v.getColour() != null && !v.getColour().isBlank()) colours.add(v.getColour());
                variantTotalStock += (v.getStockQuantity() != null ? v.getStockQuantity() : 0);
            }
            dto.setVariants(variantDtos);
            dto.setStockQuantity(variantTotalStock);
        } else {
            dto.setStockQuantity(p.getStockQuantity() != null ? p.getStockQuantity() : 0);
        }

        dto.setAvailableSizes(new ArrayList<>(sizes));
        dto.setAvailableColours(new ArrayList<>(colours));
        return dto;
    }

    private ProductImageDto toImageDto(ProductImage img) {
        ProductImageDto dto = new ProductImageDto();
        dto.setId(img.getId());
        dto.setImageUrl(img.getImageUrl());
        dto.setAltText(img.getAltText());
        dto.setPrimaryImage(img.isPrimaryImage());
        dto.setDisplayOrder(img.getDisplayOrder());
        return dto;
    }
}
