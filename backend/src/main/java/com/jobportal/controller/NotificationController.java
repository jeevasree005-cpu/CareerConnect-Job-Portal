package com.jobportal.controller;
import com.jobportal.model.*;
import com.jobportal.repository.NotificationRepository;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController @RequestMapping("/api/notifications") public class NotificationController {
 private final NotificationRepository repo;
 public NotificationController(NotificationRepository repo){this.repo=repo;}
 @GetMapping public List<Notification> list(@AuthenticationPrincipal User u){return repo.findByRecipientIdOrderByCreatedAtDesc(u.getId());}
 @PatchMapping("/{id}") public Notification read(@PathVariable Long id,@AuthenticationPrincipal User u){var n=repo.findByIdAndRecipientId(id,u.getId()).orElseThrow();n.setReadFlag(true);return repo.save(n);}
 @PatchMapping("/read-all") public void all(@AuthenticationPrincipal User u){var ns=list(u);ns.forEach(n->n.setReadFlag(true));repo.saveAll(ns);}
}
