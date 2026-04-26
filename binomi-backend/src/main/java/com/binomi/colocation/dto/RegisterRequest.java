package com.binomi.colocation.dto;

public class RegisterRequest {
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String cin;
    private String ville;
    private String password;
    private String confirm;
    private String role;
    private String genre;

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getCin() { return cin; }
    public void setCin(String cin) { this.cin = cin; }

    public String getVille() { return ville; }
    public void setVille(String ville) { this.ville = ville; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getConfirm() { return confirm; }
    public void setConfirm(String confirm) { this.confirm = confirm; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getGenre() { return genre; }
    public void setGenre(String genre) { this.genre = genre; }
}
