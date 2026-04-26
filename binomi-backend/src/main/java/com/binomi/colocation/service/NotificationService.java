package com.binomi.colocation.service;

import com.binomi.colocation.model.Notification;
import com.binomi.colocation.repository.NotificationRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class NotificationService {

    private final NotificationRepository repo;

    public NotificationService(NotificationRepository repo) {
        this.repo = repo;
    }

    public void createNotification(String ownerId, String candidatName,
                                   String postId, String postTitre, String ville) {
        Notification n = new Notification();
        n.setUserId(ownerId);
        n.setCandidat(candidatName);
        n.setPostId(postId);
        n.setPostTitre(postTitre);
        n.setVille(ville);
        n.setAppliedAt(LocalDateTime.now());
        n.setCreatedAt(LocalDateTime.now());
        repo.save(n);
    }

    public void createSpaceNotification(String userId, String otherName,
                                        String postTitre, String code, String spaceId) {
        Notification n = new Notification();
        n.setUserId(userId);
        n.setCandidat(otherName);
        n.setPostTitre(postTitre);
        n.setType("SPACE_CREATED");
        n.setSpaceId(spaceId);
        n.setSpaceCode(code);
        n.setAppliedAt(LocalDateTime.now());
        n.setCreatedAt(LocalDateTime.now());
        repo.save(n);
    }

    /** Notify applicant when owner accepts or rejects their candidature */
    public void createCandidatureDecisionNotification(String applicantId, String ownerName,
                                                       String postId, String postTitre,
                                                       boolean accepted) {
        Notification n = new Notification();
        n.setUserId(applicantId);
        n.setCandidat(ownerName);
        n.setPostId(postId);
        n.setPostTitre(postTitre);
        n.setType(accepted ? "CANDIDATURE_ACCEPTED" : "CANDIDATURE_REJECTED");
        n.setMessage(accepted
            ? ownerName + " a accepté votre candidature pour \"" + postTitre + "\""
            : ownerName + " a refusé votre candidature pour \"" + postTitre + "\"");
        n.setCreatedAt(LocalDateTime.now());
        repo.save(n);
    }

    /** Notify post owner when admin approves or rejects their announcement */
    public void createAdminDecisionNotification(String ownerId, String postId,
                                                 String postTitre, boolean approved,
                                                 String reason) {
        Notification n = new Notification();
        n.setUserId(ownerId);
        n.setPostId(postId);
        n.setPostTitre(postTitre);
        n.setType(approved ? "POST_APPROVED" : "POST_REJECTED");
        n.setMessage(approved
            ? "✅ Votre annonce \"" + postTitre + "\" a été validée par l'administrateur"
            : "❌ Votre annonce \"" + postTitre + "\" a été refusée" + (reason != null && !reason.isBlank() ? " : " + reason : ""));
        n.setCreatedAt(LocalDateTime.now());
        repo.save(n);
    }

    public void createGenericNotification(String userId, String type, String message) {
        Notification n = new Notification();
        n.setUserId(userId);
        n.setType(type);
        n.setMessage(message);
        n.setCreatedAt(LocalDateTime.now());
        repo.save(n);
    }

    public List<Notification> getForUser(String userId) {
        return repo.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Map<String, Long> getCount(String userId) {
        return Map.of("count", repo.countByUserIdAndReadFalse(userId));
    }

    public void markRead(String notifId, String userId) {
        repo.findById(notifId).ifPresent(n -> {
            if (n.getUserId().equals(userId)) {
                n.setRead(true);
                repo.save(n);
            }
        });
    }

    public void markAllRead(String userId) {
        List<Notification> notifs = repo.findByUserIdOrderByCreatedAtDesc(userId);
        notifs.forEach(n -> n.setRead(true));
        repo.saveAll(notifs);
    }

    public void clearRead(String userId) {
        List<Notification> read = repo.findByUserIdAndReadTrue(userId);
        repo.deleteAll(read);
    }
}
