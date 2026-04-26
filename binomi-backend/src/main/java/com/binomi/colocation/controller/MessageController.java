package com.binomi.colocation.controller;

import com.binomi.colocation.model.ColocationSpace;
import com.binomi.colocation.model.Message;
import com.binomi.colocation.model.User;
import com.binomi.colocation.repository.UserRepository;
import com.binomi.colocation.service.ColocationSpaceService;
import com.binomi.colocation.service.MessageService;
import com.binomi.colocation.service.SseService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    private final MessageService messageService;
    private final ColocationSpaceService spaceService;
    private final UserRepository userRepo;
    private final SseService sseService;

    public MessageController(MessageService messageService,
                              ColocationSpaceService spaceService,
                              UserRepository userRepo,
                              SseService sseService) {
        this.messageService = messageService;
        this.spaceService   = spaceService;
        this.userRepo       = userRepo;
        this.sseService     = sseService;
    }

    private String userId(Authentication auth) {
        return ((User) auth.getPrincipal()).getId();
    }

    private Optional<ColocationSpace> guardSpace(String spaceId, String userId) {
        Optional<ColocationSpace> space = spaceService.getById(spaceId);
        if (space.isEmpty() || !space.get().getMemberIds().contains(userId))
            return Optional.empty();
        return space;
    }

    /** SSE stream — client subscribes once; receives "message", "private", "typing" events. */
    @GetMapping(value = "/space/{spaceId}/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter stream(@PathVariable String spaceId, Authentication auth) {
        String userId = userId(auth);
        if (guardSpace(spaceId, userId).isEmpty())
            throw new RuntimeException("Accès refusé");
        return sseService.subscribe(spaceId);
    }

    /** Notify other members that current user is typing. */
    @PostMapping("/space/{spaceId}/typing")
    public ResponseEntity<?> typing(@PathVariable String spaceId, Authentication auth) {
        String userId = userId(auth);
        if (guardSpace(spaceId, userId).isEmpty())
            return ResponseEntity.status(403).body(Map.of("message", "Accès refusé"));

        User user = userRepo.findById(userId).orElseThrow();
        sseService.broadcast(spaceId, "typing", Map.of(
                "senderId",   userId,
                "senderName", user.getFirstName() + " " + user.getLastName()
        ));
        return ResponseEntity.ok(Map.of("ok", true));
    }

    /** Get group messages for a space. */
    @GetMapping("/space/{spaceId}")
    public ResponseEntity<?> getGroupMessages(@PathVariable String spaceId, Authentication auth) {
        String userId = userId(auth);
        if (guardSpace(spaceId, userId).isEmpty())
            return ResponseEntity.status(403).body(Map.of("message", "Accès refusé"));
        return ResponseEntity.ok(messageService.getGroupMessages(spaceId));
    }

    /** Send a group message. */
    @PostMapping("/space/{spaceId}")
    public ResponseEntity<?> send(@PathVariable String spaceId,
                                   @RequestBody Map<String, String> body,
                                   Authentication auth) {
        String userId = userId(auth);
        if (guardSpace(spaceId, userId).isEmpty())
            return ResponseEntity.status(403).body(Map.of("message", "Accès refusé"));

        User user = userRepo.findById(userId).orElseThrow();
        try {
            Message msg = messageService.send(spaceId, userId,
                    user.getFirstName() + " " + user.getLastName(),
                    body.get("content"));
            sseService.broadcast(spaceId, "message", msg);
            return ResponseEntity.ok(msg);
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    /** Get private messages between caller and another member. */
    @GetMapping("/space/{spaceId}/private/{otherUserId}")
    public ResponseEntity<?> getPrivate(@PathVariable String spaceId,
                                         @PathVariable String otherUserId,
                                         Authentication auth) {
        String userId = userId(auth);
        if (guardSpace(spaceId, userId).isEmpty())
            return ResponseEntity.status(403).body(Map.of("message", "Accès refusé"));
        return ResponseEntity.ok(messageService.getPrivateMessages(spaceId, userId, otherUserId));
    }

    /** Send a private message to another member. */
    @PostMapping("/space/{spaceId}/private/{recipientId}")
    public ResponseEntity<?> sendPrivate(@PathVariable String spaceId,
                                          @PathVariable String recipientId,
                                          @RequestBody Map<String, String> body,
                                          Authentication auth) {
        String userId = userId(auth);
        if (guardSpace(spaceId, userId).isEmpty())
            return ResponseEntity.status(403).body(Map.of("message", "Accès refusé"));

        User sender    = userRepo.findById(userId).orElseThrow();
        User recipient = userRepo.findById(recipientId)
                .orElseThrow(() -> new RuntimeException("Destinataire introuvable"));

        try {
            Message msg = messageService.sendPrivate(
                    spaceId,
                    userId,
                    sender.getFirstName() + " " + sender.getLastName(),
                    recipientId,
                    recipient.getFirstName() + " " + recipient.getLastName(),
                    body.get("content")
            );
            // Broadcast to the whole space; frontend filters by recipientId
            sseService.broadcast(spaceId, "private", msg);
            return ResponseEntity.ok(msg);
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }
}
