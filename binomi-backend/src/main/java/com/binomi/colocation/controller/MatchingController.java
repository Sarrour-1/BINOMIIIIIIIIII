package com.binomi.colocation.controller;

import com.binomi.colocation.model.ColocPost;
import com.binomi.colocation.service.MatchingService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/colocposts")
@CrossOrigin
public class MatchingController {

    private final MatchingService matchingService;

    public MatchingController(MatchingService matchingService) {
        this.matchingService = matchingService;
    }

    @GetMapping("/matches")
    public List<ColocPost> getMatches(Authentication auth) {
        String email = auth.getName();
        return matchingService.getMatches(email);
    }
}