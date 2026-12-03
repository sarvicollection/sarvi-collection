package com.sarvicollection.sarvicollection.Repository;

import com.sarvicollection.sarvicollection.Models.StoreCollection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface StoreCollectionRepository extends JpaRepository<StoreCollection, Long> {
    interface CollectionSummary {
        Long getId();
        String getName();
        String getSlug();
        String getDescription();
        String getImageUrl();
        Integer getDisplayOrder();
        boolean isActive();
        long getCategoryCount();
        LocalDateTime getCreatedAt();
        LocalDateTime getUpdatedAt();
    }

    List<StoreCollection> findByActiveTrueOrderByDisplayOrderAscNameAsc();
    List<StoreCollection> findAllByOrderByDisplayOrderAscNameAsc();

    @Query("""
            SELECT c.id AS id,
                   c.name AS name,
                   c.slug AS slug,
                   c.description AS description,
                   c.imageUrl AS imageUrl,
                   c.displayOrder AS displayOrder,
                   c.active AS active,
                   COUNT(cat.id) AS categoryCount,
                   c.createdAt AS createdAt,
                   c.updatedAt AS updatedAt
            FROM StoreCollection c
            LEFT JOIN c.categories cat
            WHERE c.active = true
            GROUP BY c.id, c.name, c.slug, c.description, c.imageUrl, c.displayOrder, c.active, c.createdAt, c.updatedAt
            ORDER BY c.displayOrder ASC, c.name ASC
            """)
    List<CollectionSummary> findActiveSummaries();

    @Query("""
            SELECT c.id AS id,
                   c.name AS name,
                   c.slug AS slug,
                   c.description AS description,
                   c.imageUrl AS imageUrl,
                   c.displayOrder AS displayOrder,
                   c.active AS active,
                   COUNT(cat.id) AS categoryCount,
                   c.createdAt AS createdAt,
                   c.updatedAt AS updatedAt
            FROM StoreCollection c
            LEFT JOIN c.categories cat
            GROUP BY c.id, c.name, c.slug, c.description, c.imageUrl, c.displayOrder, c.active, c.createdAt, c.updatedAt
            ORDER BY c.displayOrder ASC, c.name ASC
            """)
    List<CollectionSummary> findAllSummaries();

    Optional<StoreCollection> findByNameIgnoreCase(String name);
    Optional<StoreCollection> findBySlugIgnoreCase(String slug);
    boolean existsByNameIgnoreCase(String name);
}

