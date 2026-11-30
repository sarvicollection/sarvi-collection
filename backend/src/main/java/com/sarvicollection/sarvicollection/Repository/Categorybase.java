package com.sarvicollection.sarvicollection.Repository;

import com.sarvicollection.sarvicollection.Models.Category;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface Categorybase extends JpaRepository<Category, Long> {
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
