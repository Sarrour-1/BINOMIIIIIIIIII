package com.binomi.colocation.repository;

import com.binomi.colocation.model.BudgetExpense;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface BudgetExpenseRepository extends MongoRepository<BudgetExpense, String> {
    List<BudgetExpense> findBySpaceIdOrderByCreatedAtDesc(String spaceId);
    void deleteBySpaceId(String spaceId);
}
