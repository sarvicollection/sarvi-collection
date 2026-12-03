package com.sarvicollection.sarvicollection.Repository;

import com.sarvicollection.sarvicollection.Models.Subcategory;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface SubcategoryRepository extends JpaRepository<Subcategory, Long> {
    interface SubcategorySummary {
        Long getId();
        String getName();
        String getSlug();
        String getDescription();
        String getImageUrl();
        boolean isActive();
        Integer getDisplayOrder();
        Long getCategoryId();
        String getCategoryName();
        String getCategoryProductname();
        String getCategorySlug();
        LocalDateTime getCreatedAt();
        LocalDateTime getUpdatedAt();
    }

    @Query("""
            SELECT s.id AS id,
                   s.name AS name,
                   s.slug AS slug,
                   s.description AS description,
                   s.imageUrl AS imageUrl,
                   s.active AS active,
                   s.displayOrder AS displayOrder,
                   cat.id AS categoryId,
                   cat.name AS categoryName,
                   cat.productname AS categoryProductname,
                   cat.slug AS categorySlug,
                   s.createdAt AS createdAt,
                   s.updatedAt AS updatedAt
            FROM Subcategory s
            LEFT JOIN s.category cat
            WHERE s.category.id IN :categoryIds AND (:activeOnly = false OR s.active = true)
            ORDER BY s.displayOrder ASC, s.name ASC
            """)
    List<SubcategorySummary> findSummariesByCategoryIds(@Param("categoryIds") List<Long> categoryIds,
                                                        @Param("activeOnly") boolean activeOnly);

    @Query("""
            SELECT s.id AS id,
                   s.name AS name,
                   s.slug AS slug,
                   s.description AS description,
                   s.imageUrl AS imageUrl,
                   s.active AS active,
                   s.displayOrder AS displayOrder,
                   cat.id AS categoryId,
                   cat.name AS categoryName,
                   cat.productname AS categoryProductname,
                   cat.slug AS categorySlug,
                   s.createdAt AS createdAt,
                   s.updatedAt AS updatedAt
            FROM Subcategory s
            LEFT JOIN s.category cat
            WHERE (:categoryId IS NULL OR cat.id = :categoryId)
              AND (:activeOnly = false OR s.active = true)
            ORDER BY s.displayOrder ASC, s.name ASC
            """)
    List<SubcategorySummary> findSummaries(@Param("categoryId") Long categoryId,
                                           @Param("activeOnly") boolean activeOnly);

    @Query("""
            SELECT s.id AS id,
                   s.name AS name,
                   s.slug AS slug,
                   s.description AS description,
                   s.imageUrl AS imageUrl,
                   s.active AS active,
                   s.displayOrder AS displayOrder,
                   cat.id AS categoryId,
                   cat.name AS categoryName,
                   cat.productname AS categoryProductname,
                   cat.slug AS categorySlug,
                   s.createdAt AS createdAt,
                   s.updatedAt AS updatedAt
            FROM Subcategory s
            LEFT JOIN s.category cat
            WHERE LOWER(s.slug) = LOWER(:slug)
            """)
    Optional<SubcategorySummary> findSummaryBySlugIgnoreCase(@Param("slug") String slug);

    @EntityGraph(attributePaths = {"category"})
    List<Subcategory> findByCategoryIdAndActiveTrueOrderByDisplayOrderAscNameAsc(Long categoryId);
    @EntityGraph(attributePaths = {"category"})
    List<Subcategory> findByCategoryIdOrderByDisplayOrderAscNameAsc(Long categoryId);
    @EntityGraph(attributePaths = {"category"})
    List<Subcategory> findByActiveTrueOrderByDisplayOrderAscNameAsc();
    @EntityGraph(attributePaths = {"category"})
    List<Subcategory> findAllByOrderByDisplayOrderAscNameAsc();
    @EntityGraph(attributePaths = {"category"})
    Optional<Subcategory> findBySlugIgnoreCase(String slug);
    boolean existsByNameIgnoreCaseAndCategoryId(String name, Long categoryId);
}

