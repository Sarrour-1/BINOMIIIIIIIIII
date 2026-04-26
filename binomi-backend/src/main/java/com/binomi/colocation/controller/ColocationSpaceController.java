package com.binomi.colocation.controller;

import com.binomi.colocation.model.ColocationSpace;
import com.binomi.colocation.model.User;
import com.binomi.colocation.service.ColocationSpaceService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/spaces")
public class ColocationSpaceController {

    private final ColocationSpaceService spaceService;

    public ColocationSpaceController(ColocationSpaceService spaceService) {
        this.spaceService = spaceService;
    }

    private String userId(Authentication auth) {
        return ((User) auth.getPrincipal()).getId();
    }

    /** Returns the current user's colocation space (null if none). */
    @GetMapping("/mine")
    public ResponseEntity<?> getMySpace(Authentication auth) {
        Optional<ColocationSpace> space = spaceService.getMySpace(userId(auth));
        return ResponseEntity.ok(space.orElse(null));
    }

    /** All spaces where the current user is a member. */
    @GetMapping("/mine-all")
    public ResponseEntity<?> getAllMine(Authentication auth) {
        List<ColocationSpace> spaces = spaceService.getAllMySpaces(userId(auth));
        return ResponseEntity.ok(spaces);
    }

    /** Get the space linked to a specific post (owner only). */
    @GetMapping("/by-post/{postId}")
    public ResponseEntity<?> getByPost(@PathVariable String postId, Authentication auth) {
        return ResponseEntity.ok(spaceService.getByPost(postId, userId(auth)).orElse(null));
    }

    /** Owner sends the space code as a notification to a specific user (the applicant). */
    @PostMapping("/{spaceId}/send-code")
    public ResponseEntity<?> sendCode(@PathVariable String spaceId,
                                       @RequestBody Map<String, String> body,
                                       Authentication auth) {
        String targetUserId = body.get("userId");
        if (targetUserId == null || targetUserId.isBlank())
            return ResponseEntity.badRequest().body(Map.of("message", "userId requis"));
        try {
            spaceService.sendCodeToUser(spaceId, targetUserId, userId(auth));
            return ResponseEntity.ok(Map.of("sent", true));
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    /** Leave the space (removes the current user from memberIds). */
    @DeleteMapping("/{spaceId}/leave")
    public ResponseEntity<?> leaveSpace(@PathVariable String spaceId, Authentication auth) {
        try {
            spaceService.leaveSpace(spaceId, userId(auth));
            return ResponseEntity.ok(Map.of("left", true));
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    /** Owner invites a user by email — sends code notification to them. */
    @PostMapping("/{spaceId}/invite-by-email")
    public ResponseEntity<?> inviteByEmail(@PathVariable String spaceId,
                                            @RequestBody Map<String, String> body,
                                            Authentication auth) {
        String email = body.get("email");
        if (email == null || email.isBlank())
            return ResponseEntity.badRequest().body(Map.of("message", "E-mail requis"));
        try {
            spaceService.inviteByEmail(spaceId, email.trim(), userId(auth));
            return ResponseEntity.ok(Map.of("sent", true));
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    /** Join a space by entering its 6-char code. */
    @PostMapping("/join")
    public ResponseEntity<?> join(@RequestBody Map<String, String> body, Authentication auth) {
        String code = body.get("code");
        if (code == null || code.isBlank())
            return ResponseEntity.badRequest().body(Map.of("message", "Code requis"));
        try {
            ColocationSpace space = spaceService.joinByCode(userId(auth), code.trim());
            return ResponseEntity.ok(space);
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }
}
