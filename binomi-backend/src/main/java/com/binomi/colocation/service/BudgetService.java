package com.binomi.colocation.service;

import com.binomi.colocation.model.BudgetExpense;
import com.binomi.colocation.repository.BudgetExpenseRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class BudgetService {

    private final BudgetExpenseRepository repo;

    public BudgetService(BudgetExpenseRepository repo) {
        this.repo = repo;
    }

    public List<BudgetExpense> getBySpace(String spaceId) {
        return repo.findBySpaceIdOrderByCreatedAtDesc(spaceId);
    }

    public BudgetExpense create(String spaceId, String label, Double amount,
                                String category, String paidById, String paidByName,
                                List<String> splitAmong, String date) {
        if (label == null || label.isBlank()) throw new RuntimeException("Label requis");
        if (amount == null || amount <= 0)   throw new RuntimeException("Montant invalide");

        BudgetExpense e = new BudgetExpense();
        e.setSpaceId(spaceId);
        e.setLabel(label.trim());
        e.setAmount(amount);
        e.setCategory(category != null ? category : "Autre");
        e.setPaidById(paidById);
        e.setPaidByName(paidByName);
        e.setSplitAmong(splitAmong);
        e.setDate(date != null ? date : LocalDate.now().toString());
        e.setCreatedAt(LocalDateTime.now());
        return repo.save(e);
    }

    public void delete(String expenseId, String spaceId) {
        BudgetExpense e = repo.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("Dépense introuvable"));
        if (!e.getSpaceId().equals(spaceId))
            throw new RuntimeException("Accès refusé");
        repo.deleteById(expenseId);
    }

    public Map<String, Object> getStats(String spaceId) {
        List<BudgetExpense> all = repo.findBySpaceIdOrderByCreatedAtDesc(spaceId);
        double total = all.stream().mapToDouble(BudgetExpense::getAmount).sum();
        long count   = all.size();
        return Map.of("total", total, "count", count);
    }
}
