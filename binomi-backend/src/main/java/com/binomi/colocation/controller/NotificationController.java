package com.binomi.colocation.controller;

import com.binomi.colocation.model.Notification;
import com.binomi.colocation.model.User;
import com.binomi.colocation.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    private User getUser(Authentication auth) {
        return (User) auth.getPrincipal();
    }

    @GetMapping
    public ResponseEntity<List<Notification>> getAll(Authentication auth) {
        return ResponseEntity.ok(service.getForUser(getUser(auth).getId()));
    }

    @GetMapping("/count")
    public ResponseEntity<Map<String, Long>> getCount(Authentication auth) {
        return ResponseEntity.ok(service.getCount(getUser(auth).getId()));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<?> markRead(@PathVariable String id, Authentication auth) {
        service.markRead(id, getUser(auth).getId());
        return ResponseEntity.ok(Map.of("ok", true));
    }

    @PutMapping("/read-all")
    public ResponseEntity<?> markAllRead(Authentication auth) {
        service.markAllRead(getUser(auth).getId());
        return ResponseEntity.ok(Map.of("ok", true));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<?> clearRead(Authentication auth) {
        service.clearRead(getUser(auth).getId());
        return ResponseEntity.ok(Map.of("ok", true));
    }
}
