package com.binomi.colocation.controller;

import com.binomi.colocation.model.BudgetExpense;
import com.binomi.colocation.model.ColocationSpace;
import com.binomi.colocation.model.User;
import com.binomi.colocation.repository.UserRepository;
import com.binomi.colocation.service.BudgetService;
import com.binomi.colocation.service.ColocationSpaceService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/budget")
public class BudgetController {

    private final BudgetService budgetService;
    private final ColocationSpaceService spaceService;
    private final UserRepository userRepo;

    public BudgetController(BudgetService budgetService,
                             ColocationSpaceService spaceService,
                             UserRepository userRepo) {
        this.budgetService = budgetService;
        this.spaceService  = spaceService;
        this.userRepo      = userRepo;
    }

    private ColocationSpace resolveSpace(String spaceId, String userId) {
        ColocationSpace space = spaceService.getById(spaceId)
                .orElseThrow(() -> new RuntimeException("Espace introuvable"));
        if (!space.getMemberIds().contains(userId))
            throw new RuntimeException("Accès refusé");
        return space;
    }

    private String userId(Authentication auth) {
        return ((User) auth.getPrincipal()).getId();
    }

    @GetMapping
    public ResponseEntity<?> getAll(@RequestParam String spaceId, Authentication auth) {
        try {
            resolveSpace(spaceId, userId(auth));
            List<BudgetExpense> expenses = budgetService.getBySpace(spaceId);
            return ResponseEntity.ok(expenses);
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats(@RequestParam String spaceId, Authentication auth) {
        try {
            resolveSpace(spaceId, userId(auth));
            return ResponseEntity.ok(budgetService.getStats(spaceId));
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, Object> body, Authentication auth) {
        String userId = userId(auth);
        try {
            String spaceId = (String) body.get("spaceId");
            resolveSpace(spaceId, userId);

            User user = userRepo.findById(userId).orElseThrow();
            String paidById   = (String) body.getOrDefault("paidById", userId);
            String paidByName = (String) body.getOrDefault("paidByName",
                    user.getFirstName() + " " + user.getLastName());

            Object rawAmount = body.get("amount");
            double amount = rawAmount instanceof Number
                    ? ((Number) rawAmount).doubleValue()
                    : Double.parseDouble(rawAmount.toString());

            @SuppressWarnings("unchecked")
            List<String> splitAmong = (List<String>) body.get("splitAmong");

            BudgetExpense expense = budgetService.create(
                    spaceId,
                    (String) body.get("label"),
                    amount,
                    (String) body.get("category"),
                    paidById,
                    paidByName,
                    splitAmong,
                    (String) body.get("date")
            );
            return ResponseEntity.ok(expense);
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable String id,
                                     @RequestParam String spaceId,
                                     Authentication auth) {
        try {
            resolveSpace(spaceId, userId(auth));
            budgetService.delete(id, spaceId);
            return ResponseEntity.ok(Map.of("deleted", true));
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }
}
