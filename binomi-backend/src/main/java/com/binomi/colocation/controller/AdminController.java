package com.binomi.colocation.controller;

import com.binomi.colocation.model.ColocPost;
import com.binomi.colocation.model.User;
import com.binomi.colocation.repository.ColocPostRepository;
import com.binomi.colocation.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@CrossOrigin("*")
public class AdminController {

    private final UserRepository userRepository;
    private final ColocPostRepository postRepository;

    // ✅ ONE constructor
    public AdminController(UserRepository userRepository,
                           ColocPostRepository postRepository) {
        this.userRepository = userRepository;
        this.postRepository = postRepository;
    }

    // =========================
    // BASIC STATS
    // =========================
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {

        List<User> users = userRepository.findAll();

        long totalUsers = users.size();

        long students = users.stream()
                .filter(u -> "STUDENT".equalsIgnoreCase(u.getRole()))
                .count();

        long workers = users.stream()
                .filter(u -> "WORKER".equalsIgnoreCase(u.getRole()))
                .count();

        Map<String, Object> stats = new LinkedHashMap<>();

        stats.put("totalUsers", totalUsers);
        stats.put("students", totalUsers > 0 ? (students * 100 / totalUsers) : 0);
        stats.put("workers", totalUsers > 0 ? (workers * 100 / totalUsers) : 0);

        return ResponseEntity.ok(stats);
    }

    // =========================
    // FULL DASHBOARD
    // =========================
    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard() {

        List<User> users = userRepository.findAll();
        List<ColocPost> posts = postRepository.findAllByOrderByCreatedAtDesc();

        long totalUsers = users.size();

        long students = users.stream()
                .filter(u -> "STUDENT".equalsIgnoreCase(u.getRole()))
                .count();

        long workers = users.stream()
                .filter(u -> "WORKER".equalsIgnoreCase(u.getRole()))
                .count();

        // =========================
        // POSTS STATS
        // =========================
        long activePosts = postRepository.countByVisibleTrue();
        long pendingPosts = postRepository.countByStatus("PENDING");
        long approvedPosts = postRepository.countByStatus("APPROVED");
        long rejectedPosts = postRepository.countByStatus("REJECTED");

        // =========================
        // USERS BY CITY
        // =========================
        Map<String, Long> byCity = users.stream()
                .filter(u -> u.getVille() != null)
                .collect(Collectors.groupingBy(User::getVille, Collectors.counting()));

        List<Map<String, Object>> byCityList = byCity.entrySet().stream()
                .map(e -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("ville", e.getKey());
                    map.put("count", e.getValue());
                    return map;
                })
                .collect(Collectors.toList());

        // =========================
        // RECENT ACTIVITY
        // =========================
        List<Map<String, Object>> recentActivity = posts.stream()
                .limit(5)
                .map(p -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("type", "post");
                    map.put("text", "Nouvelle annonce à " + p.getVille());
                    map.put("time", p.getCreatedAt() != null ? p.getCreatedAt().toString() : "");
                    return map;
                })
                .collect(Collectors.toList());

        // =========================
        // FINAL RESPONSE
        // =========================
        Map<String, Object> response = new HashMap<>();

        response.put("totalUsers", totalUsers);
        response.put("students", students);
        response.put("workers", workers);

        response.put("activePosts", activePosts);
        response.put("pendingPosts", pendingPosts);
        response.put("approvedPosts", approvedPosts);
        response.put("rejectedPosts", rejectedPosts);

        response.put("byCity", byCityList);
        response.put("recentActivity", recentActivity);

        return ResponseEntity.ok(response);
    }

    // =========================
    // USERS
    // =========================
    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {

        List<User> users = userRepository.findAll();

        users.forEach(u -> {
            u.setPassword(null);
            u.setVerificationCode(null);
        });

        return ResponseEntity.ok(users);
    }

    @PutMapping("/users/{id}/toggle")
    public ResponseEntity<?> toggleUser(@PathVariable String id) {

        return userRepository.findById(id).map(user -> {

            user.setActive(!user.isActive());
            userRepository.save(user);

            Map<String, Object> response = new HashMap<>();
            response.put("message", user.isActive() ? "User activated" : "User deactivated");
            response.put("active", user.isActive());

            return ResponseEntity.ok(response);

        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable String id) {

        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        userRepository.deleteById(id);

        Map<String, String> response = new HashMap<>();
        response.put("message", "User deleted");

        return ResponseEntity.ok(response);
    }
}