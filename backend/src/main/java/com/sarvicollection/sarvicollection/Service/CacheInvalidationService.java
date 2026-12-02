package com.sarvicollection.sarvicollection.Service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Manages per-domain change detection (isChanged) and transaction-aware
 * after-commit Redis cache invalidation so PostgreSQL is always the source of truth.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class CacheInvalidationService {

    private static final Map<String, List<String>> DOMAIN_CACHES = Map.of(
            "products", List.of("products_list", "product", "product_filters"),
            "categories", List.of("categories"),
            "subcategories", List.of("subcategories"),
            "collections", List.of("collections"),
            "storefront", List.of("storefront")
    );

    private final CacheManager cacheManager;

    private final Map<String, AtomicBoolean> changedFlags = new ConcurrentHashMap<>();
    private final Map<String, AtomicLong> domainVersions = new ConcurrentHashMap<>();

    public void markChangedAfterCommit(String... domains) {
        if (domains == null || domains.length == 0) return;

        if (TransactionSynchronizationManager.isActualTransactionActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    CompletableFuture.runAsync(() -> evictDomainsSafely(domains));
                }
            });
        } else {
            CompletableFuture.runAsync(() -> evictDomainsSafely(domains));
        }
    }

    private void evictDomainsSafely(String... domains) {
        for (String domain : domains) {
            AtomicBoolean isChanged = changedFlags.computeIfAbsent(domain, k -> new AtomicBoolean(false));
            isChanged.set(true);
            domainVersions.computeIfAbsent(domain, k -> new AtomicLong(0)).incrementAndGet();

            List<String> cacheNames = DOMAIN_CACHES.getOrDefault(domain, List.of(domain));
            for (String cacheName : cacheNames) {
                try {
                    Cache cache = cacheManager.getCache(cacheName);
                    if (cache != null) {
                        cache.clear();
                    }
                } catch (Exception ex) {
                    // Never fail or lose DB changes if Redis is temporarily unavailable
                    log.warn("Redis cache clear failed for domain={} cache={}: {}", domain, cacheName, ex.getMessage());
                }
            }
            isChanged.set(false);
        }
    }

    public boolean isChanged(String domain) {
        AtomicBoolean flag = changedFlags.get(domain);
        return flag != null && flag.get();
    }

    public long getVersion(String domain) {
        AtomicLong ver = domainVersions.get(domain);
        return ver != null ? ver.get() : 0L;
    }
}

