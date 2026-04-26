package com.binomi.colocation.service;

import com.binomi.colocation.model.Message;
import com.binomi.colocation.repository.MessageRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MessageService {

    private final MessageRepository messageRepo;

    public MessageService(MessageRepository messageRepo) {
        this.messageRepo = messageRepo;
    }

    private static final Sort BY_TIME = Sort.by(Sort.Direction.ASC, "sentAt");

    public List<Message> getGroupMessages(String spaceId) {
        return messageRepo.findGroupMessages(spaceId, BY_TIME);
    }

    public List<Message> getPrivateMessages(String spaceId, String userId1, String userId2) {
        return messageRepo.findPrivateMessages(spaceId, userId1, userId2, BY_TIME);
    }

    public Message send(String spaceId, String senderId, String senderName, String content) {
        if (content == null || content.isBlank()) throw new RuntimeException("Message vide");
        Message msg = new Message();
        msg.setSpaceId(spaceId);
        msg.setSenderId(senderId);
        msg.setSenderName(senderName);
        msg.setContent(content.trim());
        msg.setSentAt(LocalDateTime.now());
        // recipientId stays null → group message
        return messageRepo.save(msg);
    }

    public Message sendPrivate(String spaceId, String senderId, String senderName,
                               String recipientId, String recipientName, String content) {
        if (content == null || content.isBlank()) throw new RuntimeException("Message vide");
        Message msg = new Message();
        msg.setSpaceId(spaceId);
        msg.setSenderId(senderId);
        msg.setSenderName(senderName);
        msg.setContent(content.trim());
        msg.setSentAt(LocalDateTime.now());
        msg.setRecipientId(recipientId);
        msg.setRecipientName(recipientName);
        return messageRepo.save(msg);
    }
}
