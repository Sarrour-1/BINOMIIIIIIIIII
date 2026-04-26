package com.binomi.colocation.dto;

public class Preferences {

    private String budget;
    private String ville;
    private String colocs;
    private String horaire;
    private String ambiance;
    private String proprete;
    private String cuisine;
    private String fumeur;
    private String animaux;
    private String bio;

    public Preferences() {}

    public String getBudget()              { return budget; }
    public void   setBudget(String v)      { this.budget = v; }

    public String getVille()               { return ville; }
    public void   setVille(String v)       { this.ville = v; }

    public String getColocs()              { return colocs; }
    public void   setColocs(String v)      { this.colocs = v; }

    public String getHoraire()             { return horaire; }
    public void   setHoraire(String v)     { this.horaire = v; }

    public String getAmbiance()            { return ambiance; }
    public void   setAmbiance(String v)    { this.ambiance = v; }

    public String getProprete()            { return proprete; }
    public void   setProprete(String v)    { this.proprete = v; }

    public String getCuisine()             { return cuisine; }
    public void   setCuisine(String v)     { this.cuisine = v; }

    public String getFumeur()              { return fumeur; }
    public void   setFumeur(String v)      { this.fumeur = v; }

    public String getAnimaux()             { return animaux; }
    public void   setAnimaux(String v)     { this.animaux = v; }

    public String getBio()                 { return bio; }
    public void   setBio(String v)         { this.bio = v; }
}