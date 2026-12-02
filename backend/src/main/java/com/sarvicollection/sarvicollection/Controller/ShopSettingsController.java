package com.sarvicollection.sarvicollection.Controller;

import com.sarvicollection.sarvicollection.Models.ShopSettings;
import com.sarvicollection.sarvicollection.Service.ShopSettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class ShopSettingsController {

    private final ShopSettingsService settingsService;

    // Public Storefront Settings (Hero & Promo images)
    @GetMapping("/api/storefront/settings")
    public ResponseEntity<Map<String, Object>> getStorefrontSettings() {
        return ResponseEntity.ok(settingsService.getPublicStorefrontSettings());
    }

    @GetMapping("/api/storefront/image/{type}")
    public ResponseEntity<byte[]> getBannerImage(@PathVariable String type) {
        ShopSettings s = settingsService.getSettings();
        boolean isPromo = "promo".equalsIgnoreCase(type);
        byte[] data = isPromo ? s.getPromoImageData() : s.getHeroImageData();
        if (data == null) {
            return ResponseEntity.notFound().build();
        }
        String ct = isPromo ? s.getPromoImageContentType() : s.getHeroImageContentType();
        MediaType mediaType = MediaType.IMAGE_JPEG;
        if (ct != null) {
            try {
                mediaType = MediaType.parseMediaType(ct);
            } catch (Exception ignored) {}
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=86400")
                .contentType(mediaType)
                .body(data);
    }

    // Admin Endpoints
    @GetMapping("/api/admin/settings")
    public ResponseEntity<ShopSettings> getSettings() {
        return ResponseEntity.ok(settingsService.getSettings());
    }

    @PutMapping("/api/admin/settings")
    public ResponseEntity<ShopSettings> updateSettings(@RequestBody ShopSettings settings) {
        return ResponseEntity.ok(settingsService.updateSettings(settings));
    }

    @PostMapping(value = "/api/admin/settings/image/{type}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ShopSettings> uploadBannerImage(
            @PathVariable String type,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(settingsService.uploadBannerImage(type, file));
    }

    @DeleteMapping("/api/admin/settings/image/{type}")
    public ResponseEntity<ShopSettings> deleteBannerImage(@PathVariable String type) {
        return ResponseEntity.ok(settingsService.deleteBannerImage(type));
    }

    @PostMapping("/api/admin/settings/verify-pin")
    public ResponseEntity<Map<String, Boolean>> verifyPrivacyPin(@RequestBody Map<String, String> body) {
        boolean valid = settingsService.verifyPrivacyPin(body != null ? body.get("pin") : null);
        return ResponseEntity.ok(Map.of("valid", valid));
    }

    @PutMapping("/api/admin/settings/pin")
    public ResponseEntity<Map<String, String>> updatePrivacyPin(@RequestBody Map<String, String> body) {
        String currentPin = body != null ? body.get("currentPin") : null;
        String newPin = body != null ? body.get("newPin") : null;
        settingsService.updatePrivacyPin(currentPin, newPin);
        return ResponseEntity.ok(Map.of("message", "Privacy PIN updated"));
    }
}
