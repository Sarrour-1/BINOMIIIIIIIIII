package com.binomi.colocation.controller;

import com.binomi.colocation.model.CalendarEvent;
import com.binomi.colocation.model.User;
import com.binomi.colocation.repository.CalendarEventRepository;
import com.binomi.colocation.repository.UserRepository;
import com.binomi.colocation.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/calendar")
public class CalendarEventController {

    private final CalendarEventRepository calendarEventRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public CalendarEventController(CalendarEventRepository calendarEventRepository,
                                    UserRepository userRepository,
                                    NotificationService notificationService) {
        this.calendarEventRepository = calendarEventRepository;
        this.userRepository          = userRepository;
        this.notificationService     = notificationService;
    }

    // ── GET all events for a house ─────────────────────────
    @GetMapping
    public ResponseEntity<List<CalendarEvent>> getAll(
            @RequestParam String houseId,
            @RequestParam(required = false) String memberId) {

        if (memberId != null && !memberId.equals("all")) {
            return ResponseEntity.ok(
                    calendarEventRepository.findByHouseIdAndMemberIdOrderByDateAsc(houseId, memberId)
            );
        }
        return ResponseEntity.ok(calendarEventRepository.findByHouseIdOrderByDateAsc(houseId));
    }

    // ── CREATE event ───────────────────────────────────────
    @PostMapping
    public ResponseEntity<CalendarEvent> create(@RequestBody EventRequest req,
                                                 Authentication auth) {
        User currentUser = (User) auth.getPrincipal();

        CalendarEvent event = new CalendarEvent();
        event.setTitle(req.title());
        event.setDate(req.date());
        event.setTime(req.time());
        event.setColor(req.color() != null ? req.color() : "#1D9E75");
        event.setHouseId(req.houseId());
        event.setCreatedById(currentUser.getId());
        event.setCreatedByName(currentUser.getFirstName() + " " + currentUser.getLastName());

        // Resolve member info
        boolean assignedToSpecific = req.memberId() != null && !req.memberId().equals("all");
        if (assignedToSpecific) {
            userRepository.findById(req.memberId()).ifPresent(u -> {
                event.setMemberId(u.getId());
                event.setMemberName(u.getFirstName() + " " + u.getLastName());
            });
        } else {
            event.setMemberId("all");
            event.setMemberName("Toute la maison");
        }

        CalendarEvent saved = calendarEventRepository.save(event);

        // Notify assigned member (only if not themselves)
        if (assignedToSpecific && !req.memberId().equals(currentUser.getId())) {
            String creatorName = currentUser.getFirstName() + " " + currentUser.getLastName();
            notificationService.createGenericNotification(
                req.memberId(),
                "CALENDAR_ASSIGNED",
                "📅 " + creatorName + " vous a assigné un événement : \"" + req.title() + "\""
                    + (req.date() != null ? " le " + req.date() : "")
            );
        }

        return ResponseEntity.ok(saved);
    }

    // ── UPDATE event ───────────────────────────────────────
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable String id,
                                     @RequestBody EventRequest req,
                                     Authentication auth) {
        return calendarEventRepository.findById(id).map(event -> {
            if (req.title() != null) event.setTitle(req.title());
            if (req.date()  != null) event.setDate(req.date());
            if (req.time()  != null) event.setTime(req.time());
            if (req.color() != null) event.setColor(req.color());

            if (req.memberId() != null && !req.memberId().equals("all")) {
                userRepository.findById(req.memberId()).ifPresent(u -> {
                    event.setMemberId(u.getId());
                    event.setMemberName(u.getFirstName() + " " + u.getLastName());
                });
            } else if ("all".equals(req.memberId())) {
                event.setMemberId("all");
                event.setMemberName("Toute la maison");
            }

            return ResponseEntity.ok(calendarEventRepository.save(event));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── DELETE event ───────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable String id) {
        if (!calendarEventRepository.existsById(id))
            return ResponseEntity.notFound().build();
        calendarEventRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Événement supprimé"));
    }

    // ── DTO ────────────────────────────────────────────────
    record EventRequest(
            String title,
            String date,
            String time,
            String color,
            String memberId,
            String houseId
    ) {}
}
