package com.binomi.colocation.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "budget_expenses")
public class BudgetExpense {

    @Id
    private String id;
    private String spaceId;
    private String label;
    private Double amount;
    private String category;
    private String paidById;
    private String paidByName;
    private List<String> splitAmong;   // list of userIds who share this expense
    private String date;               // "YYYY-MM-DD"
    private LocalDateTime createdAt;

    public String getId()                           { return id; }
    public void   setId(String id)                  { this.id = id; }
    public String getSpaceId()                      { return spaceId; }
    public void   setSpaceId(String spaceId)        { this.spaceId = spaceId; }
    public String getLabel()                        { return label; }
    public void   setLabel(String label)            { this.label = label; }
    public Double getAmount()                       { return amount; }
    public void   setAmount(Double amount)          { this.amount = amount; }
    public String getCategory()                     { return category; }
    public void   setCategory(String category)      { this.category = category; }
    public String getPaidById()                     { return paidById; }
    public void   setPaidById(String paidById)      { this.paidById = paidById; }
    public String getPaidByName()                   { return paidByName; }
    public void   setPaidByName(String n)           { this.paidByName = n; }
    public List<String> getSplitAmong()             { return splitAmong; }
    public void   setSplitAmong(List<String> s)     { this.splitAmong = s; }
    public String getDate()                         { return date; }
    public void   setDate(String date)              { this.date = date; }
    public LocalDateTime getCreatedAt()             { return createdAt; }
    public void   setCreatedAt(LocalDateTime t)     { this.createdAt = t; }
}
