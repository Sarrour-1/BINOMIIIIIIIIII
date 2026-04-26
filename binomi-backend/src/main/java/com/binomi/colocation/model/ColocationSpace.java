package com.binomi.colocation.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Document(collection = "colocation_spaces")
public class ColocationSpace {

    @Id
    private String id;
    private String postId;
    private String postTitre;
    private String code;                      // 6-char unique join code
    private List<String> memberIds;           // all user IDs in this space
    private Map<String, String> memberNames;  // userId -> "Prénom Nom"
    private Double loyer;                     // monthly rent from the post
    private LocalDateTime createdAt;

    public String getId()                          { return id; }
    public void   setId(String id)                 { this.id = id; }
    public String getPostId()                      { return postId; }
    public void   setPostId(String postId)         { this.postId = postId; }
    public String getPostTitre()                   { return postTitre; }
    public void   setPostTitre(String postTitre)   { this.postTitre = postTitre; }
    public String getCode()                        { return code; }
    public void   setCode(String code)             { this.code = code; }
    public List<String> getMemberIds()             { return memberIds; }
    public void   setMemberIds(List<String> m)     { this.memberIds = m; }
    public Map<String, String> getMemberNames()    { return memberNames; }
    public void   setMemberNames(Map<String, String> m) { this.memberNames = m; }
    public Double getLoyer()                       { return loyer; }
    public void   setLoyer(Double loyer)           { this.loyer = loyer; }
    public LocalDateTime getCreatedAt()            { return createdAt; }
    public void   setCreatedAt(LocalDateTime t)    { this.createdAt = t; }
}
