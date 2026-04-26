package com.binomi.colocation.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "colocPost")
public class ColocPost {

    @Id
    private String id;

    @Field("Nom")
    private String titre;

    @Field("Description")
    private String description;

    @Field("Region")
    private String ville;

    @Field("Departement")
    private String departement;

    @Field("Emplacement")
    private String emplacement;

    @Field("Price")
    private Double loyer;

    @Field("Superficie")
    private Double superficie;

    @Field("Chambres")
    private Integer nombreChambres;

    @Field("Type")
    private String typeOccupant;

    @Field("Disponible")
    private String disponible;

    @Field("Capacite")
    private Integer capacite;

    @Field("Colocataires")
    private Integer colocataires;

    @Field("imageURL")
    private String imageUrl;

    @Field("status")
    private String status;

    // =========================
    // CHAMPS MÉTIER
    // =========================

    private String typeChambre;
    private Integer budget;
    private Integer nombreColoc;

    // PROPRIETAIRE
    private String proprietaireId;
    private ProprietaireInfo proprietaire;
    private String proprietairePrenom;
    private String proprietaireNom;



    // =========================
    // GESTION & VALIDATION
    // =========================

    //  FIX IMPORTANT
    private Boolean visible = false;

    private String accessCode;

    private String rejectionReason;

    private List<String> candidatureIds;

    private List<CandidatureDetail> candidaturesDetails = new ArrayList<>();

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();

    // =========================
    // GETTERS & SETTERS
    // =========================

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }

    public String getNom() { return titre; }
    public void setNom(String titre) { this.titre = titre; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getVille() { return ville; }
    public void setVille(String ville) { this.ville = ville; }

    public Double getLoyer() { return loyer; }
    public void setLoyer(Double loyer) { this.loyer = loyer; }

    public Double getSuperficie() { return superficie; }
    public void setSuperficie(Double superficie) { this.superficie = superficie; }

    public Integer getCapacite() { return capacite; }
    public void setCapacite(Integer capacite) { this.capacite = capacite; }

    public Integer getNombreColoc() { 
    return this.nombreChambres; 
}

public void setNombreColoc(Integer nombreColoc) { 
    this.nombreChambres = nombreColoc; 
}

    public String getDepartement() { return departement; }
    public void setDepartement(String departement) { this.departement = departement; }

    public String getEmplacement() { return emplacement; }
    public void setEmplacement(String emplacement) { this.emplacement = emplacement; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getTypeOccupant() { return typeOccupant; }
    public void setTypeOccupant(String typeOccupant) { this.typeOccupant = typeOccupant; }

    public String getDisponible() { return disponible; }
    public void setDisponible(String disponible) { this.disponible = disponible; }

    public Integer getColocataires() { return colocataires; }
    public void setColocataires(Integer colocataires) { this.colocataires = colocataires; }

    public String getProprietairePrenom() { return proprietairePrenom; }
    public void setProprietairePrenom(String proprietairePrenom) { this.proprietairePrenom = proprietairePrenom; }

    public String getProprietaireNom() { return proprietaireNom; }
    public void setProprietaireNom(String proprietaireNom) { this.proprietaireNom = proprietaireNom; }

    public String getTypeChambre() { return typeChambre; }
    public void setTypeChambre(String typeChambre) { this.typeChambre = typeChambre; }

    public Integer getBudget() { return budget; }
    public void setBudget(Integer budget) { this.budget = budget; }

    public String getProprietaireId() { return proprietaireId; }
    public void setProprietaireId(String proprietaireId) { this.proprietaireId = proprietaireId; }

    public ProprietaireInfo getProprietaire() { return proprietaire; }
   private Boolean validated = false;

public Boolean getValidated() { return validated; }
public void setValidated(Boolean validated) { this.validated = validated; }

    // FIX ICI (IMPORTANT)
    public Boolean getVisible() { return visible; }
    public void setVisible(Boolean visible) { this.visible = visible; }


    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getAccessCode() { return accessCode; }
    public void setAccessCode(String accessCode) { this.accessCode = accessCode; }

    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }

    public List<String> getCandidatureIds() { return candidatureIds; }
    public void setCandidatureIds(List<String> candidatureIds) { this.candidatureIds = candidatureIds; }

    public List<CandidatureDetail> getCandidaturesDetails() { return candidaturesDetails; }
    public void setCandidaturesDetails(List<CandidatureDetail> candidaturesDetails) { this.candidaturesDetails = candidaturesDetails; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }


    // =========================
    // HELPERS
    // =========================

    public boolean isDisponible() {
        return disponible != null &&
                (disponible.equalsIgnoreCase("oui") || disponible.equalsIgnoreCase("true"));
    }

    public String getProprietaireNomComplet() {
        if (proprietaire != null) {
            return proprietaire.getFirstName() + " " + proprietaire.getLastName();
        }
        return "Admin";
    }

    public void setProprietaire(ProprietaireInfo info) {
    this.proprietaire = info;
}

    public void setValidated(boolean b) {
    }

    // =========================
    // INNER CLASS — ProprietaireInfo
    // =========================

    public static class ProprietaireInfo {
        private String id;
        private String firstName;
        private String lastName;
        private String email;
        private String phone;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }

        public String getFirstName() { return firstName; }
        public void setFirstName(String firstName) { this.firstName = firstName; }

        public String getLastName() { return lastName; }
        public void setLastName(String lastName) { this.lastName = lastName; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
    }

    // =========================
    // INNER CLASS — CandidatureDetail
    // =========================

    public static class CandidatureDetail {
        private String userId;
        private String firstName;
        private String lastName;
        private String email;
        private String phone;
        private String ville;
        private String university;
        private String role;
        private String status;  

        private String budget;
        private String villeRecherchee;
        private String colocs;
        private String horaire;
        private String ambiance;
        private String proprete;
        private String cuisine;
        private String fumeur;
        private String animaux;
        private String bio;

        private LocalDateTime appliedAt = LocalDateTime.now();


        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }

        public String getUserId() { return userId; }
        public void setUserId(String userId) { this.userId = userId; }

        public String getFirstName() { return firstName; }
        public void setFirstName(String firstName) { this.firstName = firstName; }

        public String getLastName() { return lastName; }
        public void setLastName(String lastName) { this.lastName = lastName; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }

        public String getVille() { return ville; }
        public void setVille(String ville) { this.ville = ville; }

        public String getUniversity() { return university; }
        public void setUniversity(String university) { this.university = university; }

        public String getBudget() { return budget; }
        public void setBudget(String budget) { this.budget = budget; }

        public String getVilleRecherchee() { return villeRecherchee; }
        public void setVilleRecherchee(String villeRecherchee) { this.villeRecherchee = villeRecherchee; }

        public String getColocs() { return colocs; }
        public void setColocs(String colocs) { this.colocs = colocs; }

        public String getHoraire() { return horaire; }
        public void setHoraire(String horaire) { this.horaire = horaire; }

        public String getAmbiance() { return ambiance; }
        public void setAmbiance(String ambiance) { this.ambiance = ambiance; }

        public String getProprete() { return proprete; }
        public void setProprete(String proprete) { this.proprete = proprete; }

        public String getCuisine() { return cuisine; }
        public void setCuisine(String cuisine) { this.cuisine = cuisine; }

        public String getFumeur() { return fumeur; }
        public void setFumeur(String fumeur) { this.fumeur = fumeur; }

        public String getAnimaux() { return animaux; }
        public void setAnimaux(String animaux) { this.animaux = animaux; }

        public String getBio() { return bio; }
        public void setBio(String bio) { this.bio = bio; }

        public LocalDateTime getAppliedAt() { return appliedAt; }
        public void setAppliedAt(LocalDateTime appliedAt) { this.appliedAt = appliedAt; }
    }
}