package com.binomi.colocation.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "notifications")
public class Notification {

    @Id
    private String id;

    private String userId;       // post owner who receives the notification
    private String candidat;     // applicant full name
    private String postId;
    private String postTitre;
    private String ville;
    private String type = "CANDIDATURE"; // CANDIDATURE | SPACE_CREATED
    private String spaceId;
    private String spaceCode;
    private String message; // human-readable notification text
    private boolean read = false;
    private LocalDateTime appliedAt = LocalDateTime.now();
    private LocalDateTime createdAt = LocalDateTime.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getCandidat() { return candidat; }
    public void setCandidat(String candidat) { this.candidat = candidat; }

    public String getPostId() { return postId; }
    public void setPostId(String postId) { this.postId = postId; }

    public String getPostTitre() { return postTitre; }
    public void setPostTitre(String postTitre) { this.postTitre = postTitre; }

    public String getVille() { return ville; }
    public void setVille(String ville) { this.ville = ville; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getSpaceId() { return spaceId; }
    public void setSpaceId(String spaceId) { this.spaceId = spaceId; }

    public String getSpaceCode() { return spaceCode; }
    public void setSpaceCode(String spaceCode) { this.spaceCode = spaceCode; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public boolean isRead() { return read; }
    public void setRead(boolean read) { this.read = read; }

    public LocalDateTime getAppliedAt() { return appliedAt; }
    public void setAppliedAt(LocalDateTime appliedAt) { this.appliedAt = appliedAt; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
