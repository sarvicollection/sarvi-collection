package com.sarvicollection.sarvicollection.Service;

import com.sarvicollection.sarvicollection.Dto.*;
import com.sarvicollection.sarvicollection.Models.*;
import com.sarvicollection.sarvicollection.Repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class BackupService {

    private final StoreCollectionService collectionService;
    private final Categoryservice categoryservice;
    private final SubcategoryService subcategoryService;
    private final Productservice productservice;
    private final BillService billService;
    private final OrderService orderService;
    private final ShopSettingsService settingsService;

    private final StoreCollectionRepository collectionRepository;
    private final Categorybase categoryRepository;
    private final SubcategoryRepository subcategoryRepository;
    private final Productlist productRepository;

    @Transactional(readOnly = true)
    public Map<String, Object> exportBackup() {
        Map<String, Object> backup = new LinkedHashMap<>();
        backup.put("exportedAt", LocalDateTime.now().toString());
        backup.put("version", "1.0");
        backup.put("collections", collectionService.getAllCollectionsAdmin());
        backup.put("categories", categoryservice.getAllCategoriesAdmin());
        backup.put("subcategories", subcategoryService.getAllSubcategoriesAdmin(null));
        backup.put("products", productservice.searchProducts(null, null, null, null, null, null, null, null, null, null, "newest", false));
        backup.put("bills", billService.getAllBills(null, null));
        backup.put("orders", orderService.getAllOrders());
        backup.put("settings", settingsService.getSettings());
        return backup;
    }

    public Map<String, Object> restoreBackup(Map<String, Object> payload) {
        if (payload == null || payload.isEmpty()) {
            throw new IllegalArgumentException("Backup payload is empty");
        }

        int restoredCollections = 0;
        int restoredCategories = 0;
        int restoredSubcategories = 0;
        int restoredProducts = 0;

        if (payload.get("settings") instanceof Map<?, ?> sMap) {
            ShopSettings s = new ShopSettings();
            if (sMap.get("shopName") != null) s.setShopName(String.valueOf(sMap.get("shopName")));
            if (sMap.get("shopAddress") != null) s.setShopAddress(String.valueOf(sMap.get("shopAddress")));
            if (sMap.get("mobileNumber") != null) s.setMobileNumber(String.valueOf(sMap.get("mobileNumber")));
            if (sMap.get("invoiceFooter") != null) s.setInvoiceFooter(String.valueOf(sMap.get("invoiceFooter")));
            if (sMap.get("paperSize") != null) s.setPaperSize(String.valueOf(sMap.get("paperSize")));
            if (sMap.get("billWidth") != null) s.setBillWidth(String.valueOf(sMap.get("billWidth")));
            if (sMap.get("fontSize") instanceof Number n) s.setFontSize(n.intValue());
            settingsService.updateSettings(s);
        }

        Map<Long, Long> collectionIdMap = new HashMap<>();
        if (payload.get("collections") instanceof List<?> list) {
            for (Object item : list) {
                if (!(item instanceof Map<?, ?> m) || m.get("name") == null) continue;
                String name = String.valueOf(m.get("name")).trim();
                if (name.isEmpty()) continue;
                Long oldId = toLong(m.get("id"));

                Optional<StoreCollection> existing = collectionRepository.findByNameIgnoreCase(name);
                if (existing.isPresent()) {
                    if (oldId != null) collectionIdMap.put(oldId, existing.get().getId());
                    continue;
                }

                try {
                    CollectionRequest req = new CollectionRequest();
                    req.setName(name);
                    if (m.get("slug") != null) req.setSlug(String.valueOf(m.get("slug")));
                    if (m.get("description") != null) req.setDescription(String.valueOf(m.get("description")));
                    if (m.get("imageUrl") != null) req.setImageUrl(String.valueOf(m.get("imageUrl")));
                    if (m.get("displayOrder") instanceof Number n) req.setDisplayOrder(n.intValue());
                    if (m.get("active") instanceof Boolean b) req.setActive(b);
                    CollectionDto created = collectionService.createCollection(req);
                    if (oldId != null) collectionIdMap.put(oldId, created.getId());
                    restoredCollections++;
                } catch (Exception ignored) {
                }
            }
        }

        Map<Long, Long> categoryIdMap = new HashMap<>();
        if (payload.get("categories") instanceof List<?> list) {
            for (Object item : list) {
                if (!(item instanceof Map<?, ?> m) || m.get("name") == null) continue;
                String name = String.valueOf(m.get("name")).trim();
                if (name.isEmpty()) continue;
                Long oldId = toLong(m.get("id"));

                Optional<Category> existing = categoryRepository.findByNameIgnoreCase(name);
                if (existing.isPresent()) {
                    if (oldId != null) categoryIdMap.put(oldId, existing.get().getId());
                    continue;
                }

                try {
                    CategoryRequest req = new CategoryRequest();
                    req.setName(name);
                    if (m.get("slug") != null) req.setSlug(String.valueOf(m.get("slug")));
                    if (m.get("description") != null) req.setDescription(String.valueOf(m.get("description")));
                    if (m.get("imageUrl") != null) req.setImageUrl(String.valueOf(m.get("imageUrl")));
                    if (m.get("displayOrder") instanceof Number n) req.setDisplayOrder(n.intValue());
                    if (m.get("active") instanceof Boolean b) req.setActive(b);
                    Long oldColId = toLong(m.get("collectionId"));
                    if (oldColId != null && collectionIdMap.containsKey(oldColId)) {
                        req.setCollectionId(collectionIdMap.get(oldColId));
                    }
                    CategoryDto created = categoryservice.createCategory(req);
                    if (oldId != null) categoryIdMap.put(oldId, created.getId());
                    restoredCategories++;
                } catch (Exception ignored) {
                }
            }
        }

        Map<Long, Long> subcategoryIdMap = new HashMap<>();
        if (payload.get("subcategories") instanceof List<?> list) {
            for (Object item : list) {
                if (!(item instanceof Map<?, ?> m) || m.get("name") == null) continue;
                String name = String.valueOf(m.get("name")).trim();
                if (name.isEmpty()) continue;
                Long oldId = toLong(m.get("id"));
                Long oldCatId = toLong(m.get("categoryId"));
                Long targetCatId = oldCatId != null ? categoryIdMap.getOrDefault(oldCatId, oldCatId) : null;
                if (targetCatId == null) continue;

                List<Subcategory> existingSubs = subcategoryRepository.findByCategoryIdOrderByDisplayOrderAscNameAsc(targetCatId);
                Optional<Subcategory> match = existingSubs.stream()
                        .filter(s -> s.getName() != null && s.getName().equalsIgnoreCase(name))
                        .findFirst();
                if (match.isPresent()) {
                    if (oldId != null) subcategoryIdMap.put(oldId, match.get().getId());
                    continue;
                }

                try {
                    SubcategoryRequest req = new SubcategoryRequest();
                    req.setName(name);
                    req.setCategoryId(targetCatId);
                    if (m.get("slug") != null) req.setSlug(String.valueOf(m.get("slug")));
                    if (m.get("description") != null) req.setDescription(String.valueOf(m.get("description")));
                    if (m.get("displayOrder") instanceof Number n) req.setDisplayOrder(n.intValue());
                    if (m.get("active") instanceof Boolean b) req.setActive(b);
                    SubcategoryDto created = subcategoryService.createSubcategory(req);
                    if (oldId != null) subcategoryIdMap.put(oldId, created.getId());
                    restoredSubcategories++;
                } catch (Exception ignored) {
                }
            }
        }

        if (payload.get("products") instanceof List<?> list) {
            Set<String> existingNames = new HashSet<>();
            Set<String> existingBarcodes = new HashSet<>();
            for (Productbase p : productRepository.findAll()) {
                if (p.getName() != null) existingNames.add(p.getName().trim().toLowerCase());
                if (p.getBarcode() != null && !p.getBarcode().isBlank()) existingBarcodes.add(p.getBarcode().trim().toLowerCase());
            }

            for (Object item : list) {
                if (!(item instanceof Map<?, ?> m) || m.get("name") == null) continue;
                String name = String.valueOf(m.get("name")).trim();
                if (name.isEmpty()) continue;
                String barcode = m.get("barcode") != null ? String.valueOf(m.get("barcode")).trim() : null;

                if (existingNames.contains(name.toLowerCase()) ||
                        (barcode != null && !barcode.isEmpty() && existingBarcodes.contains(barcode.toLowerCase()))) {
                    continue;
                }

                Long oldCatId = toLong(m.get("categoryId"));
                Long targetCatId = oldCatId != null ? categoryIdMap.getOrDefault(oldCatId, oldCatId) : null;
                if (targetCatId == null || !categoryRepository.existsById(targetCatId)) continue;

                try {
                    ProductRequest req = new ProductRequest();
                    req.setName(name);
                    req.setCategoryId(targetCatId);
                    Long oldColId = toLong(m.get("collectionId"));
                    if (oldColId != null) req.setCollectionId(collectionIdMap.getOrDefault(oldColId, oldColId));
                    Long oldSubId = toLong(m.get("subcategoryId"));
                    if (oldSubId != null) req.setSubcategoryId(subcategoryIdMap.getOrDefault(oldSubId, oldSubId));
                    if (m.get("brand") != null) req.setBrand(String.valueOf(m.get("brand")));
                    if (m.get("description") != null) req.setDescription(String.valueOf(m.get("description")));
                    if (barcode != null && !barcode.isEmpty()) req.setBarcode(barcode);
                    if (m.get("purchasePrice") instanceof Number n) req.setPurchasePrice(n.doubleValue());
                    if (m.get("price") instanceof Number n) req.setPrice(n.doubleValue());
                    if (m.get("discountPrice") instanceof Number n) req.setDiscountPrice(n.doubleValue());
                    if (m.get("stockQuantity") instanceof Number n) req.setStockQuantity(n.intValue());
                    if (m.get("active") instanceof Boolean b) req.setActive(b);

                    if (m.get("images") instanceof List<?> imgs) {
                        List<ProductRequest.ImageInput> imgDtos = new ArrayList<>();
                        for (Object imgObj : imgs) {
                            if (imgObj instanceof Map<?, ?> im && im.get("imageUrl") != null) {
                                ProductRequest.ImageInput dto = new ProductRequest.ImageInput();
                                dto.setImageUrl(String.valueOf(im.get("imageUrl")));
                                if (im.get("altText") != null) dto.setAltText(String.valueOf(im.get("altText")));
                                if (im.get("primaryImage") instanceof Boolean b) dto.setPrimaryImage(b);
                                if (im.get("displayOrder") instanceof Number n) dto.setDisplayOrder(n.intValue());
                                imgDtos.add(dto);
                            }
                        }
                        req.setImages(imgDtos);
                    }

                    if (m.get("variants") instanceof List<?> vars) {
                        List<ProductRequest.VariantInput> varDtos = new ArrayList<>();
                        for (Object varObj : vars) {
                            if (varObj instanceof Map<?, ?> vm) {
                                ProductRequest.VariantInput dto = new ProductRequest.VariantInput();
                                if (vm.get("size") != null) dto.setSize(String.valueOf(vm.get("size")));
                                if (vm.get("colour") != null) dto.setColour(String.valueOf(vm.get("colour")));
                                if (vm.get("stockQuantity") instanceof Number n) dto.setStockQuantity(n.intValue());
                                if (vm.get("sku") != null) dto.setSku(String.valueOf(vm.get("sku")));
                                varDtos.add(dto);
                            }
                        }
                        req.setVariants(varDtos);
                    }

                    productservice.createProduct(req);
                    existingNames.add(name.toLowerCase());
                    if (barcode != null && !barcode.isEmpty()) existingBarcodes.add(barcode.toLowerCase());
                    restoredProducts++;
                } catch (Exception ignored) {
                }
            }
        }

        return Map.of(
                "status", "restored",
                "restoredCollections", restoredCollections,
                "restoredCategories", restoredCategories,
                "restoredSubcategories", restoredSubcategories,
                "restoredProducts", restoredProducts,
                "restoredAt", LocalDateTime.now().toString()
        );
    }

    private Long toLong(Object val) {
        if (val instanceof Number n) return n.longValue();
        return null;
    }
}

