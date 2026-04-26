package com.binomi.colocation.service;

import com.binomi.colocation.model.ColocPost;
import com.binomi.colocation.model.User;
import com.binomi.colocation.repository.ColocPostRepository;
import com.binomi.colocation.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;


@Component
public class DataLoader implements CommandLineRunner {

    private final UserRepository      userRepository;
    private final ColocPostRepository colocPostRepository;
    private final PasswordEncoder     passwordEncoder;

    public DataLoader(UserRepository userRepository,
                      ColocPostRepository colocPostRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository      = userRepository;
        this.colocPostRepository = colocPostRepository;
        this.passwordEncoder     = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedAdminUser();
        seedTestUser();       // ← AJOUT
        seedSamplePosts();
    }

    private void seedAdminUser() {
        if (!userRepository.existsByEmail("admin@binomi.tn")) {
            User admin = new User();
            admin.setEmail("admin@binomi.tn");
            admin.setPassword(passwordEncoder.encode("Admin@2024"));
            admin.setFirstName("Admin");
            admin.setLastName("BINOMI");
            admin.setVille("Tunis");
            admin.setRole("WORKER");
            admin.setActive(true);
            admin.setEmailVerified(true);
            userRepository.save(admin);
            System.out.println("==> [SEED] Admin : admin@binomi.tn / Admin@2024");
        }
    }


    private void seedTestUser() {
        if (!userRepository.existsByEmail("user@binomi.tn")) {
            User user = new User();
            user.setEmail("user@binomi.tn");
            user.setPassword(passwordEncoder.encode("User@2024"));
            user.setFirstName("Mohamed");
            user.setLastName("Ben Ali");
            user.setCin("12345678");
            user.setPhone("20123456");
            user.setVille("Tunis");
            user.setGenre("Homme");
            user.setRole("STUDENT");
            user.setActive(true);
            user.setEmailVerified(true); // pré-vérifié
            userRepository.save(user);
            System.out.println("==> [SEED] User  : user@binomi.tn / User@2024");
        }
    }

    private void seedSamplePosts() {
        if (colocPostRepository.count() == 0) {
            List<ColocPost> posts = List.of(
                    buildPost("Studio moderne Lac 1", "Belle colocation dans un quartier calme du Lac 1. Cuisine equipee, internet fibre inclus. Ideal pour etudiant serieux. Morning person prefere.", "Tunis", 450, 2, "Studio", 65),
                    buildPost("Appartement T3 Centre Sousse", "Grand appartement T3 colocation 3 personnes. Situe a 5 min faculte. Charges comprises. Ambiance conviviale.", "Sousse", 380, 3, "Chambre", 90),
                    buildPost("Chambre meublee Sfax Medina", "Chambre individuelle meublee, quartier securise. Ambiance studieuse. Non-fumeur obligatoire.", "Sfax", 280, 2, "Chambre", 18),
                    buildPost("Colocation Ariana 4 chambres", "Appartement 4 chambres entre Sup Com et INSAT. WiFi fibre, cuisine moderne, terrasse. Night persons acceptes.", "Ariana", 300, 4, "Chambre", 120),
                    buildPost("Duplex La Marsa vue mer", "Duplex spacieux vue partielle mer. Colocation 3 personnes, quartier haut standing. Piscine commune.", "La Marsa", 700, 3, "Chambre", 140),
                    buildPost("Studio Monastir Centre", "Studio T1 equipe a deux pas de la faculte de medecine. Tout inclus eau electricite internet.", "Monastir", 350, 1, "Studio", 45),
                    buildPost("Appartement Ben Arous 3 pieces", "Appartement 3 pieces residence securisee. Gardien 24h, parking. 2 colocs recherches profil calme.", "Ben Arous", 320, 2, "Chambre", 80),
                    buildPost("Villa Carthage 5 chambres", "Villa avec jardin Carthage. 4 chambres colocation. Piscine salle de sport. Budget 600 DT minimum.", "Carthage", 600, 4, "Chambre", 200)
            );
            colocPostRepository.saveAll(posts);
            System.out.println("==> [SEED] " + posts.size() + " annonces creees");
        }
    }

    private ColocPost buildPost(String titre, String description, String ville,
                                double loyer, int colocs, String type, int superficie) {
        ColocPost p = new ColocPost();
        p.setTitre(titre);
        p.setDescription(description);
        p.setVille(ville);
        p.setLoyer(loyer);
        p.setNombreColoc(colocs);
        p.setTypeChambre(type);
        p.setSuperficie((double) superficie);
        p.setVisible(true);
        p.setDisponible(String.valueOf(true));
        p.setProprietairePrenom("BINOMI");
        p.setProprietaireNom("Demo");
        return p;
    }
}