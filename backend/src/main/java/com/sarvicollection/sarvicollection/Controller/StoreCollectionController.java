package com.sarvicollection.sarvicollection.Controller;

import com.sarvicollection.sarvicollection.Dto.CollectionDto;
import com.sarvicollection.sarvicollection.Dto.CollectionRequest;
import com.sarvicollection.sarvicollection.Models.StoreCollection;
import com.sarvicollection.sarvicollection.Service.StoreCollectionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class StoreCollectionController {

    private final StoreCollectionService collectionService;

    @GetMapping("/api/collections")
    public ResponseEntity<List<CollectionDto>> getActiveCollections() {
        return ResponseEntity.ok(collectionService.getActiveCollections());
    }

    @GetMapping("/api/admin/collections")
    public ResponseEntity<List<CollectionDto>> getAllCollectionsAdmin() {
        return ResponseEntity.ok(collectionService.getAllCollectionsAdmin());
    }

    @PostMapping("/api/admin/collections")
    public ResponseEntity<CollectionDto> createCollection(@Valid @RequestBody CollectionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(collectionService.createCollection(request));
    }

    @PutMapping("/api/admin/collections/{id}")
    public ResponseEntity<CollectionDto> updateCollection(
            @PathVariable Long id,
            @Valid @RequestBody CollectionRequest request) {
        return ResponseEntity.ok(collectionService.updateCollection(id, request));
    }

    @DeleteMapping("/api/admin/collections/{id}")
    public ResponseEntity<Void> deleteCollection(@PathVariable Long id) {
        collectionService.deleteCollection(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/api/admin/collections/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CollectionDto> uploadCollectionImage(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(collectionService.uploadImage(id, file));
    }

    @GetMapping("/api/collections/image/{id}")
    public ResponseEntity<byte[]> getCollectionImage(@PathVariable Long id) {
        StoreCollection col = collectionService.getEntityById(id);
        if (col.getImageData() == null) {
            return ResponseEntity.notFound().build();
        }
        MediaType mediaType = MediaType.IMAGE_JPEG;
        if (col.getImageContentType() != null) {
            try {
                mediaType = MediaType.parseMediaType(col.getImageContentType());
            } catch (Exception ignored) {}
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=604800, immutable")
                .contentType(mediaType)
                .body(col.getImageData());
    }
}

