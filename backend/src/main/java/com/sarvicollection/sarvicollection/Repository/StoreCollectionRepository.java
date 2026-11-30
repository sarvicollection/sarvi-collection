package com.sarvicollection.sarvicollection.Repository;

import com.sarvicollection.sarvicollection.Models.StoreCollection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StoreCollectionRepository extends JpaRepository<StoreCollection, Long> {
    List<StoreCollection> findByActiveTrueOrderByDisplayOrderAscNameAsc();
    List<StoreCollection> findAllByOrderByDisplayOrderAscNameAsc();
    Optional<StoreCollection> findByNameIgnoreCase(String name);
    Optional<StoreCollection> findBySlugIgnoreCase(String slug);
    boolean existsByNameIgnoreCase(String name);
}

