package com.binomi.colocation.repository;

import com.binomi.colocation.model.ColocPost;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;

public interface ColocPostRepository extends MongoRepository<ColocPost, String> {

    // FRONTEND - Annonces publiques (visible + status APPROVED)

    List<ColocPost> findByVisibleTrueAndStatus(String status);

    List<ColocPost> findByVisibleTrueAndStatusAndVilleContainingIgnoreCase(String status, String ville);

    // =========================
    // TES MÉTHODES EXISTANTES (conservées)
    // =========================
    List<ColocPost> findByVilleAndVisibleTrue(String ville);
    List<ColocPost> findByVisibleTrue();
    long countByVisibleTrue();

    List<ColocPost> findByDisponibleIgnoreCase(String disponible);
    List<ColocPost> findByVilleAndVisibleTrueAndDisponibleIgnoreCase(String ville, String disponible);

    List<ColocPost> findByTypeOccupant(String typeOccupant);
    List<ColocPost> findByVilleAndTypeOccupant(String ville, String typeOccupant);

    List<ColocPost> findByCapaciteGreaterThanEqual(Integer capacite);

    @Query("{ $expr: { $gt: ['$capacite', '$colocataires'] } }")
    List<ColocPost> findAvailablePosts();

    @Query("{ 'visible': true, $expr: { $gt: ['$capacite', '$colocataires'] } }")
    List<ColocPost> findAvailableVisiblePosts();

    // =========================
    // PROPRIÉTAIRE
    // =========================
    List<ColocPost> findByProprietaireId(String proprietaireId);

    // =========================
    // STATUS / ADMIN
    // =========================
    List<ColocPost> findByStatus(String status);
    long countByStatus(String status);

    // Pour l'admin : voir toutes les annonces
    List<ColocPost> findAllByOrderByCreatedAtDesc();
}