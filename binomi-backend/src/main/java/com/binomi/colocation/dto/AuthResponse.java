package com.binomi.colocation.dto;

import com.binomi.colocation.model.User;

import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;

public class AuthResponse {

    private String token;
    private UserDto user;

    public AuthResponse() {}

    public AuthResponse(String token, UserDto user) {
        this.token = token;
        this.user  = user;
    }

    public String  getToken()           { return token; }
    public void    setToken(String v)   { this.token = v; }
    public UserDto getUser()            { return user; }
    public void    setUser(UserDto v)   { this.user = v; }

    public static class UserDto {

        private String        id;
        private String        email;
        private String        firstName;
        private String        lastName;
        private String        phone;
        private String        cin;
        private String        genre;
        private String        role;
        private String        ville;
        private List<String>  roles;
        private int           profileComplete;
        private Preferences   preferences;
        private String        avatarUrl;
        private boolean       emailVerified;
        private LocalDateTime createdAt;

        public UserDto() {}

        public UserDto(User u) {
            this.id             = u.getId();
            this.email          = u.getEmail();
            this.firstName      = u.getFirstName();
            this.lastName       = u.getLastName();
            this.phone          = u.getPhone();
            this.cin            = u.getCin();
            this.genre          = u.getGenre();
            this.role           = u.getRole();
            this.ville          = u.getVille();
            this.roles          = new ArrayList<>(u.getRoles()); // ✅ FIX
            this.profileComplete= u.getProfileComplete();
            this.preferences    = u.getPreferences();
            this.avatarUrl      = u.getAvatarUrl();
            this.emailVerified  = u.isEmailVerified();
            this.createdAt      = u.getCreatedAt();
        }

        // getters / setters ...

        public String getId() { return id; }
        public void setId(String v) { this.id = v; }

        public String getEmail() { return email; }
        public void setEmail(String v) { this.email = v; }

        public String getFirstName() { return firstName; }
        public void setFirstName(String v) { this.firstName = v; }

        public String getLastName() { return lastName; }
        public void setLastName(String v) { this.lastName = v; }

        public String getPhone() { return phone; }
        public void setPhone(String v) { this.phone = v; }

        public String getCin() { return cin; }
        public void setCin(String v) { this.cin = v; }

        public String getGenre() { return genre; }
        public void setGenre(String v) { this.genre = v; }

        public String getRole() { return role; }
        public void setRole(String v) { this.role = v; }

        public String getVille() { return ville; }
        public void setVille(String v) { this.ville = v; }

        public List<String> getRoles() { return roles; }
        public void setRoles(List<String> v) { this.roles = v; }

        public int getProfileComplete() { return profileComplete; }
        public void setProfileComplete(int v) { this.profileComplete = v; }

        public Preferences getPreferences() { return preferences; }
        public void setPreferences(Preferences v) { this.preferences = v; }

        public String getAvatarUrl() { return avatarUrl; }
        public void setAvatarUrl(String v) { this.avatarUrl = v; }

        public boolean isEmailVerified() { return emailVerified; }
        public void setEmailVerified(boolean v) { this.emailVerified = v; }

        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime v) { this.createdAt = v; }
    }
}