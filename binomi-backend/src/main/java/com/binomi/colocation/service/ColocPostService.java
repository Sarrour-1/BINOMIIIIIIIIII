package com.binomi.colocation.service;

import com.binomi.colocation.model.ColocPost;
import com.binomi.colocation.model.User;
import com.binomi.colocation.repository.ColocPostRepository;
import com.binomi.colocation.repository.UserRepository;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.util.*;

import org.springframework.beans.factory.annotation.Value;

@Service 
public class ColocPostService {

    private final ColocPostRepository postRepo;
    private final UserRepository userRepo;
    private final NotificationService notificationService;
    private final ColocationSpaceService spaceService;

    @Value("${upload.dir}")
    private String uploadDir;

    public ColocPostService(ColocPostRepository postRepo, UserRepository userRepo,
                            NotificationService notificationService,
                            ColocationSpaceService spaceService) {
        this.postRepo = postRepo;
        this.userRepo = userRepo;
        this.notificationService = notificationService;
        this.spaceService = spaceService;
    }

    // ================= CREATE =================
    public ColocPost createPost(String userId,
                                String titre,
                                String description,
                                String ville,
                                Double loyer,
                                Double superficie,
                                Integer capacite,
                                String departement,
                                String emplacement,
                                String typeChambre,
                                Integer nombreColoc,
                                MultipartFile image) throws IOException {

        User user = userRepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        ColocPost post = new ColocPost();

        post.setTitre(titre);
        post.setDescription(description);
        post.setVille(ville);
        post.setLoyer(loyer);
        post.setSuperficie(superficie != null ? superficie : 0.0);
        post.setCapacite(capacite != null ? capacite : 1);
        post.setDepartement(departement);
        post.setEmplacement(emplacement);
        post.setTypeOccupant(typeChambre != null ? typeChambre : "Etudiant");
        post.setNombreColoc(nombreColoc != null ? nombreColoc : 0);
        post.setColocataires(0);
        post.setDisponible("oui");

        post.setStatus("PENDING");
        post.setVisible(false);
        post.setValidated(false);
        post.setProprietaireId(userId);

        post.setCandidatureIds(new ArrayList<>());
        post.setCandidaturesDetails(new ArrayList<>());
        post.setCreatedAt(LocalDateTime.now());
        post.setUpdatedAt(LocalDateTime.now());

        // Proprietaire snapshot
        ColocPost.ProprietaireInfo info = new ColocPost.ProprietaireInfo();
        info.setId(user.getId());
        info.setFirstName(user.getFirstName());
        info.setLastName(user.getLastName());
        info.setEmail(user.getEmail());
        info.setPhone(user.getPhone());
        post.setProprietaire(info);

        if (image != null && !image.isEmpty()) {
            post.setImageUrl(saveImage(image));
        }

        return postRepo.save(post);
    }

    // ================= UPDATE =================
    public ColocPost updatePost(String postId, String userId,
                                ColocPost updated, MultipartFile image) throws IOException {

        ColocPost post = postRepo.findById(postId)
                .orElseThrow(() -> new RuntimeException("Annonce introuvable"));

        boolean isAdmin = userRepo.findById(userId)
                .map(u -> u.getRoles() != null && u.getRoles().contains("ROLE_ADMIN"))
                .orElse(false);

        if (!isAdmin && !post.getProprietaireId().equals(userId)) {
            throw new RuntimeException("Non autorisé");
        }

        if (updated.getTitre() != null) post.setTitre(updated.getTitre());
        if (updated.getDescription() != null) post.setDescription(updated.getDescription());
        if (updated.getVille() != null) post.setVille(updated.getVille());
        if (updated.getLoyer() != null) post.setLoyer(updated.getLoyer());
        if (updated.getSuperficie() != null) post.setSuperficie(updated.getSuperficie());
        if (updated.getCapacite() != null) post.setCapacite(updated.getCapacite());
        if (updated.getDepartement() != null) post.setDepartement(updated.getDepartement());
        if (updated.getEmplacement() != null) post.setEmplacement(updated.getEmplacement());
        if (updated.getTypeOccupant() != null) post.setTypeOccupant(updated.getTypeOccupant());
        if (updated.getNombreColoc() != null) post.setNombreColoc(updated.getNombreColoc());

        if (image != null && !image.isEmpty()) {
            post.setImageUrl(saveImage(image));
        }

        if (!isAdmin) {
            post.setStatus("PENDING");
            post.setVisible(false);
            post.setValidated(false);
        }

        post.setUpdatedAt(LocalDateTime.now());
        return postRepo.save(post);
    }

    // ================= APPLY =================
    public void applyWithDetails(String postId, User applicant) {

        ColocPost post = postRepo.findById(postId)
                .orElseThrow(() -> new RuntimeException("Annonce introuvable"));

        if (!"APPROVED".equals(post.getStatus()))
            throw new RuntimeException("Cette annonce n'est pas disponible.");

        if (applicant.getId().equals(post.getProprietaireId()))
            throw new RuntimeException("Vous ne pouvez pas postuler à votre propre annonce.");

        List<String> ids = post.getCandidatureIds() != null
                ? new ArrayList<>(post.getCandidatureIds()) : new ArrayList<>();

        if (ids.contains(applicant.getId()))
            throw new RuntimeException("Vous avez déjà postulé.");

        ids.add(applicant.getId());
        post.setCandidatureIds(ids);

        List<ColocPost.CandidatureDetail> details = post.getCandidaturesDetails() != null
                ? new ArrayList<>(post.getCandidaturesDetails()) : new ArrayList<>();

        ColocPost.CandidatureDetail d = new ColocPost.CandidatureDetail();
        d.setUserId(applicant.getId());
        d.setFirstName(applicant.getFirstName());
        d.setLastName(applicant.getLastName());
        d.setEmail(applicant.getEmail());
        d.setPhone(applicant.getPhone());
        d.setVille(applicant.getVille());


        d.setRole(applicant.getRoles() != null && !applicant.getRoles().isEmpty()
                ? applicant.getRoles().get(0).replace("ROLE_", "") : null);

        d.setStatus("PENDING"); // ✔ FIX IMPORTANT
        d.setAppliedAt(LocalDateTime.now());

        details.add(d);
        post.setCandidaturesDetails(details);
        post.setUpdatedAt(LocalDateTime.now());

        postRepo.save(post);

        notificationService.createNotification(
                post.getProprietaireId(),
                applicant.getFirstName() + " " + applicant.getLastName(),
                postId,
                post.getTitre(),
                applicant.getVille()
        );
    }

    // ================= UPDATE CANDIDATURE =================
    public ColocPost updateCandidatureStatus(String postId, String applicantUserId,
                                              String newStatus, String ownerId, String code) {

        ColocPost post = postRepo.findById(postId)
                .orElseThrow(() -> new RuntimeException("Annonce introuvable"));

        if (!post.getProprietaireId().equals(ownerId))
            throw new RuntimeException("Non autorisé");

        List<ColocPost.CandidatureDetail> details = post.getCandidaturesDetails();

        if (details != null) {
            details.stream()
                    .filter(cd -> applicantUserId.equals(cd.getUserId()))
                    .findFirst()
                    .ifPresent(cd -> cd.setStatus(newStatus));
        }

        if ("ACCEPTED".equals(newStatus)) {
            // Use the pre-set post access code if available, otherwise use the code from the request
            String finalCode = (post.getAccessCode() != null && !post.getAccessCode().isBlank())
                    ? post.getAccessCode()
                    : code;
            if (finalCode == null || finalCode.isBlank())
                throw new RuntimeException("Un code d'accès est requis. Définissez-le d'abord dans votre annonce.");
            int current = post.getColocataires() != null ? post.getColocataires() : 0;
            post.setColocataires(current + 1);
            spaceService.createSpace(postId, post.getTitre(), post.getLoyer(), ownerId, applicantUserId, finalCode);
            // Notify applicant of acceptance
            userRepo.findById(ownerId).ifPresent(owner ->
                notificationService.createCandidatureDecisionNotification(
                    applicantUserId,
                    owner.getFirstName() + " " + owner.getLastName(),
                    postId, post.getTitre(), true)
            );
        } else if ("REJECTED".equals(newStatus)) {
            // Notify applicant of rejection
            userRepo.findById(ownerId).ifPresent(owner ->
                notificationService.createCandidatureDecisionNotification(
                    applicantUserId,
                    owner.getFirstName() + " " + owner.getLastName(),
                    postId, post.getTitre(), false)
            );
        }

        post.setUpdatedAt(LocalDateTime.now());
        return postRepo.save(post);
    }

    // ================= GET CANDIDATURES =================
    public List<ColocPost.CandidatureDetail> getCandidaturesForPost(String postId, String ownerId) {

        ColocPost post = postRepo.findById(postId)
                .orElseThrow(() -> new RuntimeException("Annonce introuvable"));

        if (!post.getProprietaireId().equals(ownerId))
            throw new RuntimeException("Non autorisé");

        return post.getCandidaturesDetails() != null
                ? post.getCandidaturesDetails()
                : List.of();
    }

    // ================= ADMIN =================
    public ColocPost validatePost(String postId) {
        ColocPost post = postRepo.findById(postId)
                .orElseThrow(() -> new RuntimeException("Annonce introuvable"));

        post.setStatus("APPROVED");
        post.setVisible(true);
        post.setValidated(true);
        post.setUpdatedAt(LocalDateTime.now());
        ColocPost saved = postRepo.save(post);
        notificationService.createAdminDecisionNotification(
            post.getProprietaireId(), postId, post.getTitre(), true, null);
        return saved;
    }

    public ColocPost rejectPost(String postId, String reason) {
        ColocPost post = postRepo.findById(postId)
                .orElseThrow(() -> new RuntimeException("Annonce introuvable"));

        post.setStatus("REJECTED");
        post.setVisible(false);
        post.setValidated(false);
        post.setRejectionReason(reason);
        post.setUpdatedAt(LocalDateTime.now());
        ColocPost saved = postRepo.save(post);
        notificationService.createAdminDecisionNotification(
            post.getProprietaireId(), postId, post.getTitre(), false, reason);
        return saved;
    }

    public ColocPost toggleVisibility(String postId) {
        ColocPost post = postRepo.findById(postId)
                .orElseThrow(() -> new RuntimeException("Annonce introuvable"));

        post.setVisible(!Boolean.TRUE.equals(post.getVisible()));
        post.setUpdatedAt(LocalDateTime.now());

        return postRepo.save(post);
    }

    // ================= QUERIES =================
    public List<ColocPost> getVisiblePosts() {
        return postRepo.findByVisibleTrue();
    }

    public List<ColocPost> getMyPosts(String proprietaireId) {
        return postRepo.findByProprietaireId(proprietaireId);
    }

    public List<ColocPost> getAllPosts() {
        return postRepo.findAll();
    }

    public void deletePost(String postId) {
        postRepo.deleteById(postId);
    }

    public ColocPost updateStatus(String postId, String status) {
        ColocPost post = postRepo.findById(postId)
                .orElseThrow(() -> new RuntimeException("Annonce introuvable"));

        post.setStatus(status);
        post.setUpdatedAt(LocalDateTime.now());

        return postRepo.save(post);
    }

    public Map<String, Long> getPostStats() {
        return Map.of(
                "total", postRepo.count(),
                "pending", postRepo.countByStatus("PENDING"),
                "approved", postRepo.countByStatus("APPROVED"),
                "rejected", postRepo.countByStatus("REJECTED"),
                "visible", postRepo.countByVisibleTrue()
        );
    }

    // ================= PRIVATE =================
    private String saveImage(MultipartFile file) throws IOException {
        String original = file.getOriginalFilename();
        String ext = (original != null && original.contains("."))
                ? original.substring(original.lastIndexOf('.')) : ".jpg";

        String filename = UUID.randomUUID() + ext;

        Path dir = Paths.get(uploadDir).toAbsolutePath();
        Files.createDirectories(dir);

        Files.copy(file.getInputStream(),
                dir.resolve(filename),
                StandardCopyOption.REPLACE_EXISTING);

        return filename;
    }

  


    public ColocPost setAccessCode(String postId, String code, String ownerId) {
        ColocPost post = postRepo.findById(postId)
                .orElseThrow(() -> new RuntimeException("Annonce introuvable"));

        boolean isAdmin = userRepo.findById(ownerId)
                .map(u -> u.getRoles() != null && u.getRoles().contains("ROLE_ADMIN"))
                .orElse(false);
        if (!isAdmin && !post.getProprietaireId().equals(ownerId))
            throw new RuntimeException("Non autorisé");

        String cleaned = code.toUpperCase().trim().replaceAll("[^A-Z0-9]", "");
        if (cleaned.length() != 6)
            throw new RuntimeException("Le code doit contenir exactement 6 caractères alphanumériques.");

        post.setAccessCode(cleaned);
        post.setUpdatedAt(LocalDateTime.now());
        ColocPost saved = postRepo.save(post);

        // Create the space immediately so the owner can access it right away
        if (!isAdmin) {
            try {
                spaceService.createOwnerSpace(postId, post.getTitre(), post.getLoyer(), ownerId, cleaned);
            } catch (RuntimeException ignored) {
                // Space already exists or code conflict — owner can still access their space
            }
        }

        return saved;
    }

    public Object getPendingPosts() {
       
        throw new UnsupportedOperationException("Unimplemented method 'getPendingPosts'");
    }
}