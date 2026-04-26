package com.binomi.colocation.service;

import com.binomi.colocation.model.ColocPost;
import com.binomi.colocation.model.User;
import com.binomi.colocation.repository.ColocPostRepository;
import com.binomi.colocation.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class MatchingService {

    private final UserRepository userRepository;
    private final ColocPostRepository colocPostRepository;

    public MatchingService(UserRepository userRepository,
                           ColocPostRepository colocPostRepository) {
        this.userRepository = userRepository;
        this.colocPostRepository = colocPostRepository;
    }

    public List<ColocPost> getMatches(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Map<String, String> prefs = (Map<String, String>) user.getPreferences();

        if (prefs == null || prefs.isEmpty()) {
            return colocPostRepository.findAll();
        }

        return colocPostRepository.findAll()
                .stream()

                // ✅ visible + disponible
                .filter(post -> Boolean.TRUE.equals(post.getVisible()))
                .filter(ColocPost::isDisponible)

                // ✅ budget
                .filter(post -> matchBudget(post, prefs))

                // ✅ ville
                .filter(post -> matchVille(post, prefs))

                // ✅ type occupant (optionnel)
                .filter(post -> matchType(post, prefs))

                .collect(Collectors.toList());
    }
    // MATCHING RULES

    private boolean matchBudget(ColocPost post, Map<String, String> prefs) {

        String budgetPref = prefs.get("budget");
        if (budgetPref == null) return true;

        double loyer = post.getLoyer();

        if (budgetPref.contains("300")) {
            return loyer <= 300;
        } else if (budgetPref.contains("500")) {
            return loyer <= 500;
        } else if (budgetPref.contains("800")) {
            return loyer <= 800;
        }

        return true;
    }

    private boolean matchVille(ColocPost post, Map<String, String> prefs) {

        String villePref = prefs.get("ville");
        if (villePref == null) return true;

        return post.getVille() != null &&
                post.getVille().equalsIgnoreCase(villePref);
    }

    private boolean matchType(ColocPost post, Map<String, String> prefs) {

        String typePref = prefs.get("type");
        if (typePref == null) return true;

        return post.getTypeOccupant() != null &&
                post.getTypeOccupant().equalsIgnoreCase(typePref);
    }
}