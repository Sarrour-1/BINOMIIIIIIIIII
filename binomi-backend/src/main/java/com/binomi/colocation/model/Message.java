package com.binomi.colocation.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "messages")
public class Message {

    @Id
    private String id;
    private String spaceId;
    private String senderId;
    private String senderName;
    private String content;
    private LocalDateTime sentAt;
    private String recipientId;   // null = group message, userId = private message
    private String recipientName;

    public String getId()                       { return id; }
    public void   setId(String id)              { this.id = id; }
    public String getSpaceId()                  { return spaceId; }
    public void   setSpaceId(String spaceId)    { this.spaceId = spaceId; }
    public String getSenderId()                 { return senderId; }
    public void   setSenderId(String s)         { this.senderId = s; }
    public String getSenderName()               { return senderName; }
    public void   setSenderName(String s)       { this.senderName = s; }
    public String getContent()                  { return content; }
    public void   setContent(String c)          { this.content = c; }
    public LocalDateTime getSentAt()                   { return sentAt; }
    public void   setSentAt(LocalDateTime t)           { this.sentAt = t; }
    public String getRecipientId()                     { return recipientId; }
    public void   setRecipientId(String r)             { this.recipientId = r; }
    public String getRecipientName()                   { return recipientName; }
    public void   setRecipientName(String r)           { this.recipientName = r; }
}
