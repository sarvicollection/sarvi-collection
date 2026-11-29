package com.sarvicollection.sarvicollection.Config;

import com.sarvicollection.sarvicollection.Models.*;
import com.sarvicollection.sarvicollection.Repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final AdminUserRepository adminUserRepository;
    private final StoreCollectionRepository collectionRepository;
    private final Categorybase categorybase;
    private final ShopSettingsRepository settingsRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.username:admin}")
    private String adminUsername;

    @Value("${app.admin.password:Admin@123}")
    private String adminPassword;

    @Override
    @Transactional
    public void run(String... args) {
        seedAdminUser();
        seedSettings();
        StoreCollection menCollection = seedCollections();
        seedInitialCategories(menCollection);
    }

    private void seedAdminUser() {
        if (adminUserRepository.count() == 0) {
            AdminUser admin = new AdminUser();
            admin.setUsername(adminUsername);
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            admin.setFullName("Store Administrator");
            admin.setRole("ROLE_ADMIN");
            admin.setActive(true);
            adminUserRepository.save(admin);
        }
    }

    private void seedSettings() {
        if (settingsRepository.count() == 0) {
            settingsRepository.save(new ShopSettings());
        }
    }

    private StoreCollection seedCollections() {
        if (collectionRepository.count() > 0) {
            return collectionRepository.findByNameIgnoreCase("Men").orElse(null);
        }

        List<String> names = List.of("Men", "Women", "Kids", "Sarees", "Chudithar");
        StoreCollection men = null;
        int order = 1;
        for (String name : names) {
            StoreCollection col = new StoreCollection();
            col.setName(name);
            col.setSlug(Category.toSlug(name));
            col.setDescription(name + " fashion collection");
            col.setDisplayOrder(order++);
            col.setActive(true);
            StoreCollection saved = collectionRepository.save(col);
            if ("Men".equalsIgnoreCase(name)) {
                men = saved;
            }
        }
        return men;
    }

    private void seedInitialCategories(StoreCollection menCollection) {
        if (categorybase.count() > 0) {
            return;
        }

        Map<String, List<String>> initialStructure = new LinkedHashMap<>();
        initialStructure.put("Pants", List.of(
                "Baggy Pants", "Cargo Pants", "Straight Fit Pants",
                "Slim Fit Pants", "Formal Pants", "Jeans"
        ));
        initialStructure.put("T-Shirts", List.of(
                "Oversized T-Shirts", "Plain T-Shirts", "Printed T-Shirts",
                "Coloured T-Shirts", "Polo T-Shirts"
        ));
        initialStructure.put("Shirts", List.of(
                "Casual Shirts", "Formal Shirts", "Checked Shirts"
        ));
        initialStructure.put("Bags", List.of(
                "Backpacks", "Sling Bags", "Laptop Bags"
        ));
        initialStructure.put("Accessories", List.of(
                "Belts", "Wallets", "Caps"
        ));

        int catOrder = 1;
        for (Map.Entry<String, List<String>> entry : initialStructure.entrySet()) {
            Category cat = new Category();
            cat.setName(entry.getKey());
            cat.setProductname(entry.getKey());
            cat.setSlug(Category.toSlug(entry.getKey()));
            cat.setDescription("Explore our latest " + entry.getKey().toLowerCase() + " collection.");
            cat.setCollection(menCollection);
            cat.setActive(true);
            cat.setDisplayOrder(catOrder++);

            int subOrder = 1;
            for (String subName : entry.getValue()) {
                Subcategory sub = new Subcategory();
                sub.setName(subName);
                sub.setSlug(cat.getSlug() + "-" + Category.toSlug(subName));
                sub.setActive(true);
                sub.setDisplayOrder(subOrder++);
                sub.setCategory(cat);
                cat.getSubcategories().add(sub);
            }
            categorybase.save(cat);
        }
    }
}
