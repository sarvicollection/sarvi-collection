package com.sarvicollection.sarvicollection.Repository;

import com.sarvicollection.sarvicollection.Models.Category;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface Categorybase extends JpaRepository<Category, Long> {
    interface CategorySummary {
        Long getId();
        String getName();
        String getProductname();
        String getSlug();
        String getDescription();
        String getImageUrl();
        boolean isActive();
        Integer getDisplayOrder();
        Long getCollectionId();
        String getCollectionName();
        String getCollectionSlug();
        LocalDateTime getCreatedAt();
        LocalDateTime getUpdatedAt();
    }

    @Query("""
            SELECT c.id AS id,
                   c.name AS name,
                   c.productname AS productname,
                   c.slug AS slug,
                   c.description AS description,
                   c.imageUrl AS imageUrl,
                   c.active AS active,
                   c.displayOrder AS displayOrder,
                   col.id AS collectionId,
                   col.name AS collectionName,
                   col.slug AS collectionSlug,
                   c.createdAt AS createdAt,
                   c.updatedAt AS updatedAt
            FROM Category c
            LEFT JOIN c.collection col
            WHERE c.active = true
            ORDER BY c.displayOrder ASC, c.name ASC
            """)
    List<CategorySummary> findActiveSummaries();

    @Query("""
            SELECT c.id AS id,
                   c.name AS name,
                   c.productname AS productname,
                   c.slug AS slug,
                   c.description AS description,
                   c.imageUrl AS imageUrl,
                   c.active AS active,
                   c.displayOrder AS displayOrder,
                   col.id AS collectionId,
                   col.name AS collectionName,
                   col.slug AS collectionSlug,
                   c.createdAt AS createdAt,
                   c.updatedAt AS updatedAt
            FROM Category c
            LEFT JOIN c.collection col
            ORDER BY c.displayOrder ASC, c.name ASC
            """)
    List<CategorySummary> findAllSummaries();

    @Query("""
            SELECT c.id AS id,
                   c.name AS name,
                   c.productname AS productname,
                   c.slug AS slug,
                   c.description AS description,
                   c.imageUrl AS imageUrl,
                   c.active AS active,
                   c.displayOrder AS displayOrder,
                   col.id AS collectionId,
                   col.name AS collectionName,
                   col.slug AS collectionSlug,
                   c.createdAt AS createdAt,
                   c.updatedAt AS updatedAt
            FROM Category c
            LEFT JOIN c.collection col
            WHERE LOWER(c.slug) = LOWER(:slug)
            """)
    Optional<CategorySummary> findSummaryBySlugIgnoreCase(@Param("slug") String slug);

    @EntityGraph(attributePaths = {"subcategories", "collection"})
    List<Category> findByActiveTrueOrderByDisplayOrderAscNameAsc();

    @EntityGraph(attributePaths = {"subcategories", "collection"})
    List<Category> findAllByOrderByDisplayOrderAscNameAsc();

    @EntityGraph(attributePaths = {"subcategories", "collection"})
    Optional<Category> findBySlugIgnoreCase(String slug);
    Optional<Category> findByNameIgnoreCase(String name);
    boolean existsByNameIgnoreCase(String name);
    boolean existsBySlugIgnoreCase(String slug);
}
