package com.sarvicollection.sarvicollection.Service;

import com.sarvicollection.sarvicollection.Exception.BadRequestException;
import com.sarvicollection.sarvicollection.Models.ShopSettings;
import com.sarvicollection.sarvicollection.Repository.ShopSettingsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ShopSettingsService {

    private final ShopSettingsRepository settingsRepository;
    private final CacheInvalidationService cacheInvalidationService;

    @Transactional
    public ShopSettings getSettings() {
        return settingsRepository.findAll().stream()
                .findFirst()
                .orElseGet(() -> settingsRepository.save(new ShopSettings()));
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "storefront", key = "'public'")
    public Map<String, Object> getPublicStorefrontSettings() {
        var summaries = settingsRepository.findPublicStorefrontSummaries();
        Map<String, Object> body = new LinkedHashMap<>();
        if (!summaries.isEmpty()) {
            ShopSettingsRepository.PublicStorefrontSummary s = summaries.get(0);
            body.put("shopName", s.getShopName());
            body.put("heroImageUrl", s.getHeroImageUrl());
            body.put("promoImageUrl", s.getPromoImageUrl());
            return body;
        }
        ShopSettings s = getSettings();
        body.put("shopName", s.getShopName());
        body.put("heroImageUrl", s.getHeroImageUrl());
        body.put("promoImageUrl", s.getPromoImageUrl());
        return body;
    }

    @Transactional(readOnly = true)
    public ShopSettingsRepository.BannerImageProjection getBannerImage(String type) {
        var rows = "promo".equalsIgnoreCase(type)
                ? settingsRepository.findPromoBannerImages()
                : settingsRepository.findHeroBannerImages();
        return rows.isEmpty() ? null : rows.get(0);
    }

    @Transactional
    public ShopSettings updateSettings(ShopSettings updated) {
        ShopSettings current = getSettings();
        if (updated.getShopName() != null) current.setShopName(updated.getShopName().trim());
        if (updated.getShopAddress() != null) current.setShopAddress(updated.getShopAddress().trim());
        if (updated.getMobileNumber() != null) current.setMobileNumber(updated.getMobileNumber().trim());
        if (updated.getInvoiceFooter() != null) current.setInvoiceFooter(updated.getInvoiceFooter().trim());
        if (updated.getPaperSize() != null) current.setPaperSize(updated.getPaperSize());
        if (updated.getBillWidth() != null) current.setBillWidth(updated.getBillWidth());
        if (updated.getFontSize() != null) current.setFontSize(updated.getFontSize());
        if (updated.getHeroImageUrl() != null) current.setHeroImageUrl(updated.getHeroImageUrl());
        if (updated.getPromoImageUrl() != null) current.setPromoImageUrl(updated.getPromoImageUrl());
        ShopSettings saved = settingsRepository.save(current);
        cacheInvalidationService.markChangedAfterCommit("storefront");
        return saved;
    }

    @Transactional
    public ShopSettings uploadBannerImage(String type, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Image file is required");
        }
        ShopSettings current = getSettings();
        try {
            String contentType = file.getContentType() != null ? file.getContentType() : "image/jpeg";
            if ("promo".equalsIgnoreCase(type)) {
                current.setPromoImageData(file.getBytes());
                current.setPromoImageContentType(contentType);
                current.setPromoImageUrl("/api/storefront/image/promo?t=" + System.currentTimeMillis());
            } else {
                current.setHeroImageData(file.getBytes());
                current.setHeroImageContentType(contentType);
                current.setHeroImageUrl("/api/storefront/image/hero?t=" + System.currentTimeMillis());
            }
            ShopSettings saved = settingsRepository.save(current);
            cacheInvalidationService.markChangedAfterCommit("storefront");
            return saved;
        } catch (IOException e) {
            throw new BadRequestException("Failed to read uploaded image");
        }
    }

    @Transactional
    public ShopSettings deleteBannerImage(String type) {
        ShopSettings current = getSettings();
        if ("promo".equalsIgnoreCase(type)) {
            current.setPromoImageData(null);
            current.setPromoImageContentType(null);
            current.setPromoImageUrl(null);
        } else {
            current.setHeroImageData(null);
            current.setHeroImageContentType(null);
            current.setHeroImageUrl(null);
        }
        ShopSettings saved = settingsRepository.save(current);
        cacheInvalidationService.markChangedAfterCommit("storefront");
        return saved;
    }

    @Transactional(readOnly = true)
    public boolean verifyPrivacyPin(String pin) {
        if (pin == null) return false;
        ShopSettings current = getSettings();
        String expected = (current.getPrivacyPin() != null && !current.getPrivacyPin().isBlank())
                ? current.getPrivacyPin()
                : "1234";
        return expected.equals(pin.trim());
    }

    @Transactional
    public void updatePrivacyPin(String currentPin, String newPin) {
        if (!verifyPrivacyPin(currentPin)) {
            throw new BadRequestException("Current PIN is incorrect");
        }
        if (newPin == null || !newPin.trim().matches("\\d{4}")) {
            throw new BadRequestException("New PIN must be exactly 4 digits");
        }
        ShopSettings current = getSettings();
        current.setPrivacyPin(newPin.trim());
        settingsRepository.save(current);
    }
}
