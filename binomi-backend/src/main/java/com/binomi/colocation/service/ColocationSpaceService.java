package com.binomi.colocation.service;

import com.binomi.colocation.model.ColocationSpace;
import com.binomi.colocation.model.User;
import com.binomi.colocation.repository.ColocationSpaceRepository;
import com.binomi.colocation.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ColocationSpaceService {

    private final ColocationSpaceRepository spaceRepo;
    private final UserRepository userRepo;
    private final NotificationService notifService;

    public ColocationSpaceService(ColocationSpaceRepository spaceRepo,
                                   UserRepository userRepo,
                                   NotificationService notifService) {
        this.spaceRepo   = spaceRepo;
        this.userRepo    = userRepo;
        this.notifService = notifService;
    }

    /**
     * Creates the owner's space immediately when they define their access code.
     * If a space already exists for this post, returns it (code is immutable once set).
     */
    public ColocationSpace createOwnerSpace(String postId, String postTitre, Double loyer,
                                             String ownerId, String code) {
        // Return existing space if already created for this post
        List<ColocationSpace> existing = spaceRepo.findByMemberIdsContaining(ownerId);
        for (ColocationSpace s : existing) {
            if (s.getPostId().equals(postId)) {
                return s;
            }
        }

        String clean = code.toUpperCase().trim().replaceAll("[^A-Z0-9]", "");
        if (clean.length() != 6)
            throw new RuntimeException("Le code doit contenir exactement 6 caractères alphanumériques.");
        if (spaceRepo.existsByCode(clean))
            throw new RuntimeException("Ce code est déjà utilisé. Veuillez en choisir un autre.");

        User owner = userRepo.findById(ownerId).orElseThrow();
        ColocationSpace space = new ColocationSpace();
        space.setPostId(postId);
        space.setPostTitre(postTitre);
        space.setLoyer(loyer);
        space.setCode(clean);
        space.setMemberIds(new ArrayList<>(List.of(ownerId)));
        space.setMemberNames(new HashMap<>(Map.of(ownerId, owner.getFirstName() + " " + owner.getLastName())));
        space.setCreatedAt(LocalDateTime.now());
        return spaceRepo.save(space);
    }

    /**
     * Called when owner accepts a candidature. If the owner already has a space for this post
     * (created at code-setup time), reuses it and notifies the applicant.
     * Otherwise creates a fresh space.
     */
    public ColocationSpace createSpace(String postId, String postTitre, Double loyer,
                                       String ownerId, String applicantId, String customCode) {

        // Reuse existing space for this post (owner pre-created it when setting up the code)
        List<ColocationSpace> existing = spaceRepo.findByMemberIdsContaining(ownerId);
        for (ColocationSpace s : existing) {
            if (s.getPostId().equals(postId)) {
                User owner = userRepo.findById(ownerId).orElseThrow();
                notifService.createSpaceNotification(
                        applicantId,
                        owner.getFirstName() + " " + owner.getLastName(),
                        postTitre, s.getCode(), s.getId()
                );
                return s;
            }
        }

        // No space yet — create one now (fallback: owner skipped code-setup flow)
        String code = customCode.toUpperCase().trim().replaceAll("[^A-Z0-9]", "");
        if (code.length() != 6)
            throw new RuntimeException("Le code doit contenir exactement 6 caractères alphanumériques.");
        if (spaceRepo.existsByCode(code))
            throw new RuntimeException("Ce code est déjà utilisé. Veuillez en choisir un autre.");

        User owner = userRepo.findById(ownerId).orElseThrow();
        userRepo.findById(applicantId).orElseThrow();

        ColocationSpace space = new ColocationSpace();
        space.setPostId(postId);
        space.setPostTitre(postTitre);
        space.setLoyer(loyer);
        space.setCode(code);
        space.setMemberIds(new ArrayList<>(List.of(ownerId)));
        space.setMemberNames(new HashMap<>(Map.of(ownerId, owner.getFirstName() + " " + owner.getLastName())));
        space.setCreatedAt(LocalDateTime.now());
        space = spaceRepo.save(space);

        notifService.createSpaceNotification(
                applicantId,
                owner.getFirstName() + " " + owner.getLastName(),
                postTitre, code, space.getId()
        );

        return space;
    }

    /** User joins an existing space by entering the 6-char code. */
    public ColocationSpace joinByCode(String userId, String code) {
        ColocationSpace space = spaceRepo.findByCode(code.toUpperCase())
                .orElseThrow(() -> new RuntimeException("Code invalide ou introuvable"));

        if (!space.getMemberIds().contains(userId)) {
            User u = userRepo.findById(userId).orElseThrow();
            space.getMemberIds().add(userId);
            space.getMemberNames().put(userId, u.getFirstName() + " " + u.getLastName());
            space = spaceRepo.save(space);
        }
        return space;
    }

    /** Returns the first active space for this user (null if none). */
    public Optional<ColocationSpace> getMySpace(String userId) {
        List<ColocationSpace> spaces = spaceRepo.findByMemberIdsContaining(userId);
        return spaces.isEmpty() ? Optional.empty() : Optional.of(spaces.get(0));
    }

    /** Returns ALL spaces where this user is a member. */
    public List<ColocationSpace> getAllMySpaces(String userId) {
        return spaceRepo.findByMemberIdsContaining(userId);
    }

    /** Find a space by postId where the requester is already a member (owner). */
    public Optional<ColocationSpace> getByPost(String postId, String userId) {
        return spaceRepo.findByPostIdAndMemberIdsContaining(postId, userId);
    }

    /** Owner manually sends the space code as a notification to the applicant. */
    public void sendCodeToUser(String spaceId, String targetUserId, String requesterId) {
        ColocationSpace space = spaceRepo.findById(spaceId)
                .orElseThrow(() -> new RuntimeException("Espace introuvable"));
        if (!space.getMemberIds().contains(requesterId))
            throw new RuntimeException("Non autorisé");
        User requester = userRepo.findById(requesterId).orElseThrow();
        notifService.createSpaceNotification(
                targetUserId,
                requester.getFirstName() + " " + requester.getLastName(),
                space.getPostTitre(), space.getCode(), space.getId()
        );
    }

    public Optional<ColocationSpace> getById(String spaceId) {
        return spaceRepo.findById(spaceId);
    }

    /** Remove the current user from the space (leave). */
    public void leaveSpace(String spaceId, String userId) {
        ColocationSpace space = spaceRepo.findById(spaceId)
                .orElseThrow(() -> new RuntimeException("Espace introuvable"));
        if (!space.getMemberIds().contains(userId))
            throw new RuntimeException("Vous n'êtes pas membre de cet espace.");
        space.getMemberIds().remove(userId);
        space.getMemberNames().remove(userId);
        spaceRepo.save(space);
    }

    /** Owner invites a user by email — looks them up then sends the code notification. */
    public void inviteByEmail(String spaceId, String email, String requesterId) {
        ColocationSpace space = spaceRepo.findById(spaceId)
                .orElseThrow(() -> new RuntimeException("Espace introuvable"));
        if (!space.getMemberIds().contains(requesterId))
            throw new RuntimeException("Non autorisé");
        User target = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Aucun compte trouvé avec cet e-mail."));
        User requester = userRepo.findById(requesterId).orElseThrow();
        notifService.createSpaceNotification(
                target.getId(),
                requester.getFirstName() + " " + requester.getLastName(),
                space.getPostTitre(), space.getCode(), space.getId()
        );
    }

}
