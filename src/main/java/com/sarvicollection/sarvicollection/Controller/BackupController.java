package com.sarvicollection.sarvicollection.Controller;

import com.sarvicollection.sarvicollection.Service.BackupService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/backup")
@RequiredArgsConstructor
public class BackupController {

    private final BackupService backupService;

    @GetMapping("/export")
    public ResponseEntity<Map<String, Object>> exportBackup() {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=sarvi-collection-backup.json")
                .contentType(MediaType.APPLICATION_JSON)
                .body(backupService.exportBackup());
    }

    @PostMapping("/restore")
    public ResponseEntity<Map<String, Object>> restoreBackup(@RequestBody Map<String, Object> payload) {
        return ResponseEntity.ok(backupService.restoreBackup(payload));
    }
}

