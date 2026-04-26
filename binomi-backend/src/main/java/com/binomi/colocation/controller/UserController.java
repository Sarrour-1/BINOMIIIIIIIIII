package com.binomi.colocation.controller;

import com.binomi.colocation.dto.AuthResponse;
import com.binomi.colocation.dto.Preferences;
import com.binomi.colocation.model.User;
import com.binomi.colocation.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${upload.dir:uploads}")
    private String uploadDir;

    public UserController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /* ── GET /api/users/me ──────────────────────────────────
       Retourne le UserDto COMPLET (avec preferences, cin, genre, phone...)
    ───────────────────────────────────────────────────────── */
    @GetMapping("/me")
    public ResponseEntity<?> getMe(Authentication auth) {
        User user = getAuthUser(auth);
        return ResponseEntity.ok(new AuthResponse.UserDto(user));
    }

    /* ── GET /api/users ─────────────────────────────────────
       Retourne TOUS les utilisateurs (seulement pour ADMIN)
    ───────────────────────────────────────────────────────── */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AuthResponse.UserDto>> getAllUsers() {
        List<User> users = userRepository.findAll();
        List<AuthResponse.UserDto> userDtos = users.stream()
                .map(AuthResponse.UserDto::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(userDtos);
    }

    /* ── GET /api/users/{id} ─────────────────────────────────
       Retourne un utilisateur spécifique (seulement pour ADMIN)
    ───────────────────────────────────────────────────────── */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getUserById(@PathVariable String id) {
        return userRepository.findById(id)
                .map(user -> ResponseEntity.ok(new AuthResponse.UserDto(user)))
                .orElse(ResponseEntity.notFound().build());
    }

    /* ── PUT /api/users/admin/{id} ──────────────────────────
       Modifier un utilisateur (seulement pour ADMIN)
    ───────────────────────────────────────────────────────── */
    @PutMapping("/admin/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateUserByAdmin(@PathVariable String id,
                                               @RequestBody Map<String, String> updates) {
        return userRepository.findById(id).map(user -> {
            if (updates.containsKey("firstName") && !updates.get("firstName").isBlank())
                user.setFirstName(updates.get("firstName"));
            if (updates.containsKey("lastName") && !updates.get("lastName").isBlank())
                user.setLastName(updates.get("lastName"));
            if (updates.containsKey("phone"))   user.setPhone(updates.get("phone"));
            if (updates.containsKey("cin"))     user.setCin(updates.get("cin"));
            if (updates.containsKey("genre"))   user.setGenre(updates.get("genre"));
            if (updates.containsKey("ville"))   user.setVille(updates.get("ville"));
            if (updates.containsKey("role")) {
                user.setRole(updates.get("role"));
                user.setRoles("ADMIN".equals(updates.get("role"))
                        ? List.of("ROLE_USER", "ROLE_ADMIN") : List.of("ROLE_USER"));
            }
            userRepository.save(user);
            return ResponseEntity.ok(new AuthResponse.UserDto(user));
        }).orElse(ResponseEntity.notFound().build());
    }

    /* ── PATCH /api/users/{id}/toggle-active ─────────────────
       Activer/Désactiver un utilisateur (seulement pour ADMIN)
    ───────────────────────────────────────────────────────── */
    @PatchMapping("/{id}/toggle-active")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> toggleUserActive(@PathVariable String id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setActive(!user.isActive());
        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "message", "User status updated",
                "active", user.isActive()
        ));
    }

    /* ── DELETE /api/users/{id} ──────────────────────────────
       Supprimer un utilisateur (seulement pour ADMIN)
    ───────────────────────────────────────────────────────── */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUser(@PathVariable String id) {
        if (userRepository.existsById(id)) {
            userRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
        }
        return ResponseEntity.notFound().build();
    }

    /* ── POST /api/users ─────────────────────────────────────
       Créer un utilisateur (seulement pour ADMIN)
       Utilise directement le modèle User
    ───────────────────────────────────────────────────────── */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createUser(@RequestBody User userRequest) {
        // Vérifier si l'email existe déjà
        if (userRepository.findByEmail(userRequest.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email already exists"));
        }

        User user = new User();
        user.setFirstName(userRequest.getFirstName());
        user.setLastName(userRequest.getLastName());
        user.setEmail(userRequest.getEmail());

        // Encoder le mot de passe
        user.setPassword(passwordEncoder.encode(userRequest.getPassword()));

        user.setPhone(userRequest.getPhone());
        user.setCin(userRequest.getCin());
        user.setVille(userRequest.getVille());
        user.setRole(userRequest.getRole());
        user.setGenre(userRequest.getGenre());
        user.setActive(true);
        user.setEmailVerified(false);
        user.setCreatedAt(LocalDateTime.now());

        // Définir les rôles Spring Security
        if ("ADMIN".equals(userRequest.getRole())) {
            user.setRoles(List.of("ROLE_USER", "ROLE_ADMIN"));
        } else {
            user.setRoles(List.of("ROLE_USER"));
        }

        User savedUser = userRepository.save(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(new AuthResponse.UserDto(savedUser));
    }

    /* ── GET /api/users/members?ids=id1,id2 ────────────────
       Retourne l'avatarUrl de plusieurs membres (pour le chat)
    ───────────────────────────────────────────────────────── */
    @GetMapping("/members")
    public ResponseEntity<?> getMembers(@RequestParam String ids) {
        List<String> idList = List.of(ids.split(","));
        List<Map<String, String>> result = userRepository.findAllById(idList).stream()
                .map(u -> {
                    Map<String, String> m = new java.util.HashMap<>();
                    m.put("id",        u.getId());
                    m.put("avatarUrl", u.getAvatarUrl() != null ? u.getAvatarUrl() : "");
                    return m;
                })
                .collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    /* ── PUT /api/users/me/profile ──────────────────────────
       Mise à jour des infos de base
    ───────────────────────────────────────────────────────── */
    @PutMapping("/me/profile")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> updates,
                                           Authentication auth) {
        User user = getAuthUser(auth);

        if (updates.containsKey("firstName")) user.setFirstName(updates.get("firstName"));
        if (updates.containsKey("lastName"))  user.setLastName(updates.get("lastName"));
        if (updates.containsKey("phone"))     user.setPhone(updates.get("phone"));
        if (updates.containsKey("cin"))       user.setCin(updates.get("cin"));
        if (updates.containsKey("genre"))     user.setGenre(updates.get("genre"));
        if (updates.containsKey("role"))      user.setRole(updates.get("role"));
        if (updates.containsKey("ville"))     user.setVille(updates.get("ville"));

        userRepository.save(user);
        return ResponseEntity.ok(new AuthResponse.UserDto(user));
    }

    /* ── POST /api/users/me/avatar ─────────────────────────
       Upload / replace the current user's avatar photo
    ───────────────────────────────────────────────────────── */
    @PostMapping("/me/avatar")
    public ResponseEntity<?> uploadAvatar(@RequestParam("avatar") MultipartFile file,
                                          Authentication auth) {
        User user = getAuthUser(auth);
        try {
            String original = file.getOriginalFilename();
            String ext = (original != null && original.contains("."))
                    ? original.substring(original.lastIndexOf('.')) : ".jpg";
            String filename = UUID.randomUUID() + ext;
            Path dir = Paths.get(uploadDir).toAbsolutePath();
            Files.createDirectories(dir);
            Files.copy(file.getInputStream(), dir.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
            user.setAvatarUrl(filename);
            userRepository.save(user);
            return ResponseEntity.ok(new AuthResponse.UserDto(user));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Upload échoué"));
        }
    }

    /* ── PUT /api/users/me/preferences ─────────────────────
       Sauvegarde les préférences utilisateur
    ───────────────────────────────────────────────────────── */
    @PutMapping("/me/preferences")
    public ResponseEntity<?> updatePreferences(@RequestBody Preferences preferences,
                                               Authentication auth) {
        User user = getAuthUser(auth);

        user.setPreferences(preferences);
        user.setProfileComplete(calcProfileComplete(preferences));

        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "message",         "Préférences sauvegardées",
                "profileComplete", user.getProfileComplete()
        ));
    }

    /* ── Calcul du % de complétion ───────────────────────── */
    private int calcProfileComplete(Preferences p) {
        if (p == null) return 0;
        int filled = 0;
        if (notBlank(p.getBudget()))   filled++;
        if (notBlank(p.getVille()))    filled++;
        if (notBlank(p.getColocs()))   filled++;
        if (notBlank(p.getHoraire()))  filled++;
        if (notBlank(p.getAmbiance())) filled++;
        if (notBlank(p.getProprete())) filled++;
        if (notBlank(p.getCuisine()))  filled++;
        if (notBlank(p.getFumeur()))   filled++;
        if (notBlank(p.getAnimaux()))  filled++;
        if (notBlank(p.getBio()))      filled++;
        return (filled * 100) / 10;
    }

    private boolean notBlank(String s) {
        return s != null && !s.isBlank();
    }

    /* ── Helper : récupère le User authentifié ───────────── */
    private User getAuthUser(Authentication auth) {
        return (User) auth.getPrincipal();
    }
}