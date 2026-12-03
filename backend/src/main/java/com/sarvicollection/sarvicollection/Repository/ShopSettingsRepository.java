package com.sarvicollection.sarvicollection.Repository;

import com.sarvicollection.sarvicollection.Models.ShopSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ShopSettingsRepository extends JpaRepository<ShopSettings, Long> {
    interface PublicStorefrontSummary {
        String getShopName();
        String getHeroImageUrl();
        String getPromoImageUrl();
    }

    interface BannerImageProjection {
        byte[] getImageData();
        String getContentType();
    }

    @Query("SELECT s.shopName AS shopName, s.heroImageUrl AS heroImageUrl, s.promoImageUrl AS promoImageUrl FROM ShopSettings s ORDER BY s.id ASC")
    List<PublicStorefrontSummary> findPublicStorefrontSummaries();

    @Query("SELECT s.heroImageData AS imageData, s.heroImageContentType AS contentType FROM ShopSettings s ORDER BY s.id ASC")
    List<BannerImageProjection> findHeroBannerImages();

    @Query("SELECT s.promoImageData AS imageData, s.promoImageContentType AS contentType FROM ShopSettings s ORDER BY s.id ASC")
    List<BannerImageProjection> findPromoBannerImages();
}

