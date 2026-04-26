package com.binomi.colocation.controller;

import com.binomi.colocation.model.ColocPost;
import com.binomi.colocation.model.User;
import com.binomi.colocation.service.ColocPostService;

import lombok.Value;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/posts")
@CrossOrigin(origins = "*")
public class ColocPostController {

    private final ColocPostService service;

    public ColocPostController(ColocPostService service) {
        this.service = service;
    }

    private User getUser(Authentication auth) {
        return (User) auth.getPrincipal();
    }

    // ───────────────────────────────────────────────────────
    // PUBLIC — all visible (APPROVED + visible=true)
    // GET /api/posts?ville=Sousse&search=studio
    // ───────────────────────────────────────────────────────
    @GetMapping
    public ResponseEntity<List<ColocPost>> getAll(
            @RequestParam(required = false) String ville,
            @RequestParam(required = false) String search) {

        List<ColocPost> posts = service.getVisiblePosts();

        if ((ville == null || ville.isBlank()) && (search == null || search.isBlank())) {
            return ResponseEntity.ok(posts);
        }

        String v = ville != null ? ville.toLowerCase().trim() : "";
        List<ColocPost> filtered = posts.stream().filter(p -> {
            boolean mv = v.isEmpty() || (p.getVille() != null && p.getVille().toLowerCase().contains(v));
            boolean ms = search == null || search.isBlank() ||
                    (p.getTitre()       != null && p.getTitre().toLowerCase().contains(search.toLowerCase())) ||
                    (p.getDescription() != null && p.getDescription().toLowerCase().contains(search.toLowerCase())) ||
                    (p.getVille()       != null && p.getVille().toLowerCase().contains(search.toLowerCase()));
            return mv && ms;
        }).toList();

        return ResponseEntity.ok(filtered);
    }

    // ───────────────────────────────────────────────────────
    // GET BY ID
    // ───────────────────────────────────────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<ColocPost> getById(@PathVariable String id) {
        return service.getAllPosts().stream()
                .filter(p -> p.getId().equals(id))
                .findFirst()
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ───────────────────────────────────────────────────────
    // USER — my posts (ALL statuses: PENDING, APPROVED, REJECTED)
    // GET /api/posts/my
    // GET /api/posts/my-with-candidatures  (alias — same data, candidatures embedded)
    // ───────────────────────────────────────────────────────
    @GetMapping("/my")
    public ResponseEntity<List<ColocPost>> myPosts(Authentication auth) {
        return ResponseEntity.ok(service.getMyPosts(getUser(auth).getId()));
    }

    @GetMapping("/my-with-candidatures")
    public ResponseEntity<List<ColocPost>> myPostsWithCandidatures(Authentication auth) {
        return ResponseEntity.ok(service.getMyPosts(getUser(auth).getId()));
    }

    // ───────────────────────────────────────────────────────
    // CREATE — multipart/form-data
    // POST /api/posts
    // ───────────────────────────────────────────────────────
    
    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<?> create(
            Authentication auth,
            @RequestParam("titre")                               String        titre,
            @RequestParam(value = "description",  required = false) String     description,
            @RequestParam("ville")                               String        ville,
            @RequestParam("loyer")                               Double        loyer,
            @RequestParam(value = "superficie",   required = false) Double     superficie,
            @RequestParam(value = "capacite",     required = false) Integer    capacite,
            @RequestParam(value = "departement",  required = false) String     departement,
            @RequestParam(value = "emplacement",  required = false) String     emplacement,
            @RequestParam(value = "typeChambre",  required = false) String     typeChambre,
            @RequestParam(value = "nombreColoc",  required = false) Integer    nombreColoc,
            @RequestParam(value = "image",        required = false) MultipartFile image) {
           
        try {
            User user = getUser(auth);
            ColocPost created = service.createPost(
                    user.getId(), titre, description, ville, loyer,
                    superficie, capacite, departement, emplacement,
                    typeChambre, nombreColoc, image);
            return ResponseEntity.ok(created);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", e.getMessage()));
        }
    }

    // ───────────────────────────────────────────────────────
    // UPDATE — multipart/form-data (non-admin → re-PENDING)
    // PUT /api/posts/{id}
    // ───────────────────────────────────────────────────────
    @PutMapping(value = "/{id}", consumes = "multipart/form-data")
    public ResponseEntity<?> update(
            @PathVariable String id,
            Authentication auth,
            @RequestParam(value = "titre",        required = false) String     titre,
            @RequestParam(value = "description",  required = false) String     description,
            @RequestParam(value = "ville",        required = false) String     ville,
            @RequestParam(value = "loyer",        required = false) Double     loyer,
            @RequestParam(value = "superficie",   required = false) Double     superficie,
            @RequestParam(value = "capacite",     required = false) Integer    capacite,
            @RequestParam(value = "departement",  required = false) String     departement,
            @RequestParam(value = "emplacement",  required = false) String     emplacement,
            @RequestParam(value = "typeChambre",  required = false) String     typeChambre,
            @RequestParam(value = "nombreColoc",  required = false) Integer    nombreColoc,
            @RequestParam(value = "image",        required = false) MultipartFile image) {

        try {
            User user = getUser(auth);
            ColocPost patch = new ColocPost();
            patch.setTitre(titre);
            patch.setDescription(description);
            patch.setVille(ville);
            patch.setLoyer(loyer);
            patch.setSuperficie(superficie);
            patch.setCapacite(capacite);
            patch.setDepartement(departement);
            patch.setEmplacement(emplacement);
            patch.setTypeOccupant(typeChambre);
            patch.setNombreColoc(nombreColoc);

            ColocPost result = service.updatePost(id, user.getId(), patch, image);
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            int code = e.getMessage().contains("Non autorisé") ? 403 : 400;
            return ResponseEntity.status(code).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", e.getMessage()));
        }
    }

    // UPDATE JSON fallback (no image)
    @PutMapping(value = "/{id}", consumes = "application/json")
    public ResponseEntity<?> updateJson(
            @PathVariable String id,
            @RequestBody ColocPost updated,
            Authentication auth) {
        try {
            User user = getUser(auth);
            ColocPost result = service.updatePost(id, user.getId(), updated, null);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // ───────────────────────────────────────────────────────
    // DELETE
    // ───────────────────────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable String id, Authentication auth) {
        User user = getUser(auth);
        boolean isAdmin = user.getRoles() != null && user.getRoles().contains("ROLE_ADMIN");
        return service.getAllPosts().stream()
                .filter(p -> p.getId().equals(id))
                .findFirst()
                .map(post -> {
                    if (!isAdmin && !post.getProprietaireId().equals(user.getId()))
                        return ResponseEntity.status(403).<Object>body(Map.of("message", "Non autorisé"));
                    service.deletePost(id);
                    return ResponseEntity.<Object>ok(Map.of("message", "Supprimé"));
                })
                .orElse(ResponseEntity.notFound().<Object>build());
    }

    // ───────────────────────────────────────────────────────
    // ACCESS CODE — owner pre-sets the code for their post
    // PUT /api/posts/{id}/access-code
    // ───────────────────────────────────────────────────────
    @PutMapping("/{id}/access-code")
    public ResponseEntity<?> setAccessCode(@PathVariable String id,
                                           @RequestBody Map<String, String> body,
                                           Authentication auth) {
        try {
            String code = body.get("code");
            if (code == null || code.isBlank())
                return ResponseEntity.badRequest().body(Map.of("message", "Code requis"));
            ColocPost result = service.setAccessCode(id, code, getUser(auth).getId());
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            int statusCode = e.getMessage().contains("Non autorisé") ? 403 : 400;
            return ResponseEntity.status(statusCode).body(Map.of("message", e.getMessage()));
        }
    }

    // ───────────────────────────────────────────────────────
    // APPLY — user sends candidature
    // POST /api/posts/{id}/apply
    // ───────────────────────────────────────────────────────
    @PostMapping("/{id}/apply")
    public ResponseEntity<?> apply(@PathVariable String id, Authentication auth) {
        try {
            service.applyWithDetails(id, getUser(auth));
            return ResponseEntity.ok(Map.of("message", "Candidature envoyée avec succès"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ───────────────────────────────────────────────────────
    // CANDIDATURES — owner views applicants
    // GET /api/posts/{id}/candidatures
    // ───────────────────────────────────────────────────────
    @GetMapping("/{id}/candidatures")
    public ResponseEntity<?> getCandidatures(@PathVariable String id, Authentication auth) {
        try {
            List<ColocPost.CandidatureDetail> details =
                    service.getCandidaturesForPost(id, getUser(auth).getId());
            return ResponseEntity.ok(details);
        } catch (RuntimeException e) {
            return ResponseEntity.status(403).body(Map.of("error", e.getMessage()));
        }
    }

    // ───────────────────────────────────────────────────────
    // OWNER — accept or reject a candidature
    // PUT /api/posts/{postId}/candidatures/{userId}/status
    // Body: { "status": "ACCEPTED" } or { "status": "REJECTED" }
    // ───────────────────────────────────────────────────────
    @PutMapping("/{postId}/candidatures/{userId}/status")
    public ResponseEntity<?> updateCandidatureStatus(
            @PathVariable String postId,
            @PathVariable String userId,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        try {
            String newStatus = body.get("status");
            String accessCode = body.get("code");
            ColocPost result = service.updateCandidatureStatus(
                    postId, userId, newStatus, getUser(auth).getId(), accessCode);
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            int statusCode = e.getMessage().contains("Non autorisé") ? 403 : 400;
            return ResponseEntity.status(statusCode).body(Map.of("message", e.getMessage()));
        }
    }

    // ───────────────────────────────────────────────────────
    // ADMIN endpoints
    // ───────────────────────────────────────────────────────
    @PutMapping("/admin/{id}/validate")
    public ResponseEntity<ColocPost> validate(@PathVariable String id) {
        return ResponseEntity.ok(service.validatePost(id));
    }

    @PutMapping("/admin/{id}/reject")
    public ResponseEntity<ColocPost> reject(@PathVariable String id,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null ? body.getOrDefault("reason", "") : "";
        return ResponseEntity.ok(service.rejectPost(id, reason));
    }

    @PutMapping("/admin/{id}/toggle")
    public ResponseEntity<ColocPost> toggle(@PathVariable String id) {
        return ResponseEntity.ok(service.toggleVisibility(id));
    }

    @GetMapping("/admin/all")
    public ResponseEntity<List<ColocPost>> adminAll() {
        return ResponseEntity.ok(service.getAllPosts());
    }

    @GetMapping("/admin/pending")
    public ResponseEntity<List<ColocPost>> adminPending() {
        return ResponseEntity.ok(service.getAllPosts().stream()
                .filter(p -> "PENDING".equals(p.getStatus())).toList());
    }

    @GetMapping("/admin/stats")
    public ResponseEntity<Map<String, Long>> stats() {
        return ResponseEntity.ok(service.getPostStats());
    }
}