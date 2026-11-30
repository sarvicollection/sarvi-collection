package com.sarvicollection.sarvicollection.Service;

import com.sarvicollection.sarvicollection.Dto.*;
import com.sarvicollection.sarvicollection.Models.ShopSettings;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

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

    @Transactional
    public Map<String, Object> restoreBackup(Map<String, Object> payload) {
        int restoredCollections = 0;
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
        if (payload.get("collections") instanceof List<?> list) {
            for (Object item : list) {
                if (item instanceof Map<?, ?> m && m.get("name") != null) {
                    try {
                        CollectionRequest req = new CollectionRequest();
                        req.setName(String.valueOf(m.get("name")));
                        if (m.get("description") != null) req.setDescription(String.valueOf(m.get("description")));
                        collectionService.createCollection(req);
                        restoredCollections++;
                    } catch (Exception ignored) {
                        // skip existing collections
                    }
                }
            }
        }
        return Map.of(
                "status", "restored",
                "restoredCollections", restoredCollections,
                "restoredAt", LocalDateTime.now().toString()
        );
    }
}

