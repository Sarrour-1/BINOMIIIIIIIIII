package com.binomi.colocation.controller;

import com.binomi.colocation.dto.AuthResponse;
import com.binomi.colocation.dto.LoginRequest;
import com.binomi.colocation.dto.RegisterRequest;
import com.binomi.colocation.model.User;
import com.binomi.colocation.repository.UserRepository;
import com.binomi.colocation.security.JwtService;
import com.binomi.colocation.exception.UserAlreadyExistsException;
import com.binomi.colocation.service.EmailService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;

    public AuthController(UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          JwtService jwtService,
                          EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailService = emailService;
    }

    @Value("${app.dev.auto-verify:false}")
    private boolean autoVerify;

    // ── REGISTER ─────────────────────
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req) {

        if (req.getEmail() == null || req.getEmail().isBlank())
            return ResponseEntity.badRequest().body(Map.of("message", "Email requis"));

        if (userRepository.existsByEmail(req.getEmail()))
            throw new UserAlreadyExistsException("Un compte avec cet email existe déjà");

        if (req.getCin() != null && !req.getCin().isBlank()
                && userRepository.existsByCin(req.getCin()))
            throw new UserAlreadyExistsException("Ce numéro CIN est déjà utilisé");

        User user = new User();
        user.setFirstName(req.getFirstName());
        user.setLastName(req.getLastName());
        user.setEmail(req.getEmail());
        user.setPhone(req.getPhone());
        user.setCin(req.getCin());
        user.setVille(req.getVille());
        user.setGenre(req.getGenre());
        user.setRole(req.getRole());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setActive(true);

        if (autoVerify) {
            user.setEmailVerified(true);
            userRepository.save(user);

            return ResponseEntity.ok(Map.of(
                    "message", "Compte créé avec succès",
                    "autoVerified", true
            ));
        } else {
            String code = String.format("%06d", new Random().nextInt(999999));
            user.setVerificationCode(code);
            user.setVerificationCodeExpiry(LocalDateTime.now().plusMinutes(10));
            user.setEmailVerified(false);
            userRepository.save(user);

            try {
                emailService.sendVerificationEmail(req.getEmail(), code);
            } catch (Exception e) {
                e.printStackTrace();
                return ResponseEntity.status(500)
                        .body(Map.of("message", "Erreur envoi email : " + e.getMessage()));
            }

            return ResponseEntity.ok(Map.of("message", "Compte créé. Vérifiez votre email."));
        }
    }

    // ── VERIFY EMAIL ─────────────────
    @PostMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestBody Map<String, String> body) {

        String email = body.get("email");
        String code = body.get("code");

        if (email == null || code == null)
            return ResponseEntity.badRequest().body(Map.of("message", "Email ou code manquant"));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable"));

        if (user.isEmailVerified())
            return ResponseEntity.ok(Map.of("message", "Email déjà vérifié"));

        if (!code.equals(user.getVerificationCode()))
            return ResponseEntity.badRequest().body(Map.of("message", "Code incorrect"));

        if (LocalDateTime.now().isAfter(user.getVerificationCodeExpiry()))
            return ResponseEntity.badRequest().body(Map.of("message", "Code expiré"));

        user.setEmailVerified(true);
        user.setVerificationCode(null);
        user.setVerificationCodeExpiry(null);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Email vérifié avec succès"));
    }

    // ── RESEND CODE ──────────────────
    @PostMapping("/resend-code")
    public ResponseEntity<?> resendCode(@RequestBody Map<String, String> body) {

        String email = body.get("email");

        if (email == null)
            return ResponseEntity.badRequest().body(Map.of("message", "Email manquant"));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable"));

        if (user.isEmailVerified())
            return ResponseEntity.badRequest().body(Map.of("message", "Email déjà vérifié"));

        String code = String.format("%06d", new Random().nextInt(999999));
        user.setVerificationCode(code);
        user.setVerificationCodeExpiry(LocalDateTime.now().plusMinutes(10));
        userRepository.save(user);

        try {
            emailService.sendVerificationEmail(email, code);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                    .body(Map.of("message", "Erreur envoi email : " + e.getMessage()));
        }

        return ResponseEntity.ok(Map.of("message", "Code renvoyé"));
    }

    // ── LOGIN ────────────────────────
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {

        if (req.getEmail() == null || req.getPassword() == null)
            return ResponseEntity.badRequest().body(Map.of("message", "Email et mot de passe requis"));

        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Email ou mot de passe incorrect"));

        if (!user.isActive())
            return ResponseEntity.status(403).body(Map.of("message", "Compte désactivé"));

        if (!user.isEmailVerified())
            return ResponseEntity.status(403).body(Map.of("message", "Veuillez vérifier votre email d'abord"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPassword()))
            return ResponseEntity.status(401).body(Map.of("message", "Email ou mot de passe incorrect"));

        String token = jwtService.generateToken(user.getEmail());

        // ✅ FIX PRINCIPAL
        AuthResponse.UserDto userDto = new AuthResponse.UserDto(user);

        return ResponseEntity.ok(new AuthResponse(token, userDto));
    }
}