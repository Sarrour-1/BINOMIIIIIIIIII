package com.binomi.colocation.model;

import com.binomi.colocation.dto.Preferences;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.stream.Collectors;

@Document(collection = "users")
public class User implements UserDetails {

    @Id
    private String id;

    private String email;
    private String password;

    private String firstName;
    private String lastName;
    private String phone;
    private String cin;
    private String genre;       // "Homme" | "Femme"
    private String role;        // "STUDENT" | "WORKER"
    private String ville;
    private boolean active;
    private Preferences preferences;
    private String verificationCode;
    private LocalDateTime verificationCodeExpiry;
    // Rôles Spring Security (ex: ["ROLE_USER"] ou ["ROLE_USER","ROLE_ADMIN"])
    private List<String> roles = List.of("ROLE_USER");

    private String avatarUrl;
    private boolean emailVerified = false;



    // 0-100, calculé côté backend à chaque update des prefs
    private int profileComplete = 0;

    private LocalDateTime createdAt = LocalDateTime.now();

    // ── Constructeurs ────────────────────────────────────────
    public User() {}

    // ── UserDetails (Spring Security) ───────────────────────
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        if (roles == null) return List.of(new SimpleGrantedAuthority("ROLE_USER"));
        return roles.stream()
                .map(SimpleGrantedAuthority::new)
                .collect(Collectors.toList());
    }

    @Override public String getUsername()            { return email; }
    @Override public String getPassword()            { return password; }
    @Override public boolean isAccountNonExpired()   { return true; }
    @Override public boolean isAccountNonLocked()    { return true; }
    @Override public boolean isCredentialsNonExpired(){ return true; }
    @Override public boolean isEnabled()             { return true; }

    // ── Getters / Setters ────────────────────────────────────
    public String getId()                    { return id; }
    public void   setId(String id)           { this.id = id; }

    public String getEmail()                 { return email; }
    public void   setEmail(String email)     { this.email = email; }

    public void   setPassword(String p)      { this.password = p; }

    public String getFirstName()             { return firstName; }
    public void   setFirstName(String v)     { this.firstName = v; }

    public String getLastName()              { return lastName; }
    public void   setLastName(String v)      { this.lastName = v; }

    public String getPhone()                 { return phone; }
    public void   setPhone(String v)         { this.phone = v; }

    public String getCin()                   { return cin; }
    public void   setCin(String v)           { this.cin = v; }

    public String getGenre()                 { return genre; }
    public void   setGenre(String v)         { this.genre = v; }

    public String getRole()                  { return role; }
    public void   setRole(String v)          { this.role = v; }

    public String getVille()                 { return ville; }
    public void   setVille(String v)         { this.ville = v; }

    public List<String> getRoles()           { return roles; }
    public void   setRoles(List<String> v)   { this.roles = v; }

    public String getAvatarUrl()             { return avatarUrl; }
    public void   setAvatarUrl(String v)     { this.avatarUrl = v; }

    public boolean isEmailVerified()         { return emailVerified; }
    public void   setEmailVerified(boolean v){ this.emailVerified = v; }

    public Preferences getPreferences()      { return preferences; }
    public void   setPreferences(Preferences v){ this.preferences = v; }

    public int  getProfileComplete()         { return profileComplete; }
    public void setProfileComplete(int v)    { this.profileComplete = v; }

    public LocalDateTime getCreatedAt()      { return createdAt; }
    public void   setCreatedAt(LocalDateTime v){ this.createdAt = v; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public String getVerificationCode() { return verificationCode; }
    public void setVerificationCode(String code) { this.verificationCode = code; }

    public LocalDateTime getVerificationCodeExpiry() { return verificationCodeExpiry; }
    public void setVerificationCodeExpiry(LocalDateTime expiry) { this.verificationCodeExpiry = expiry; }
}