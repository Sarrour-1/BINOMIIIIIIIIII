package com.binomi.colocation.controller;

import com.binomi.colocation.model.ColocPost;
import com.binomi.colocation.service.ColocPostService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/posts")
@CrossOrigin("*")
@PreAuthorize("hasRole('ADMIN')")
public class AdminColocPostController {

    private final ColocPostService service;

    public AdminColocPostController(ColocPostService service) {
        this.service = service;
    }

    // ALL POSTS
    @GetMapping
    public ResponseEntity<List<ColocPost>> getAll() {
        return ResponseEntity.ok(service.getAllPosts());
    }

    // PENDING POSTS
    @GetMapping("/pending")
    public ResponseEntity<Object> getPending() {
        return ResponseEntity.ok(service.getPendingPosts());
    }

    // STATS
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> stats() {
        return ResponseEntity.ok(service.getPostStats());
    }

    // APPROVE
    @PutMapping("/{id}/approve")
    public ResponseEntity<ColocPost> approve(@PathVariable String id) {
        return ResponseEntity.ok(service.validatePost(id));
    }

    // REJECT
    @PutMapping("/{id}/reject")
    public ResponseEntity<ColocPost> reject(
            @PathVariable String id,
            @RequestBody(required = false) Map<String, String> body) {

        String reason = body != null ? body.getOrDefault("reason", "") : "";
        return ResponseEntity.ok(service.rejectPost(id, reason));
    }

    // TOGGLE VISIBILITY
    @PutMapping("/{id}/toggle")
    public ResponseEntity<ColocPost> toggle(@PathVariable String id) {
        return ResponseEntity.ok(service.toggleVisibility(id));
    }

    // DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        service.deletePost(id);
        return ResponseEntity.noContent().build();
    }
}