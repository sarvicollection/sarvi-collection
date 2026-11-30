package com.sarvicollection.sarvicollection.Repository;

import com.sarvicollection.sarvicollection.Models.Subcategory;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SubcategoryRepository extends JpaRepository<Subcategory, Long> {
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

