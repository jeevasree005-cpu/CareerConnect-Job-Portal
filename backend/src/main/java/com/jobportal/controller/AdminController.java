package com.jobportal.controller;
import com.jobportal.model.*; import com.jobportal.service.NotificationService; import com.jobportal.repository.*; import org.springframework.web.bind.annotation.*; import org.springframework.security.core.annotation.AuthenticationPrincipal; import org.springframework.web.server.ResponseStatusException; import org.springframework.http.HttpStatus; import java.util.*;
@RestController @RequestMapping("/api/admin")
public class AdminController {
 private final NotificationService notifications; private final CompanyRepository companies; private final UserRepository users; private final JobRepository jobs;
 public AdminController(CompanyRepository c,UserRepository u,JobRepository j,NotificationService n){companies=c;users=u;jobs=j;notifications=n;}
 private void check(User u){if(u==null||u.getRole()!=Role.ADMIN)throw new ResponseStatusException(HttpStatus.FORBIDDEN);}
 @GetMapping("/companies") public List<Company> companies(@AuthenticationPrincipal User u){check(u);return companies.findAll();}
 @GetMapping("/users") public List<User> users(@AuthenticationPrincipal User u){check(u);return users.findAll();}
 @GetMapping("/jobs") public List<Job> jobs(@AuthenticationPrincipal User u){check(u);return jobs.findAll();}
 @PatchMapping("/companies/{id}") public Company verify(@AuthenticationPrincipal User u,@PathVariable Long id,@RequestBody Map<String,Boolean> body){check(u);var c=companies.findById(id).orElseThrow();boolean before=Boolean.TRUE.equals(c.getVerified()); boolean approved=Boolean.TRUE.equals(body.get("verified")); c.setVerified(approved); Company saved=companies.save(c); if(before!=approved){notifications.send(saved.getRecruiter(),approved ? "Your company profile "+saved.getName()+" has been approved by the administrator." : "Approval for your company profile "+saved.getName()+" has been revoked by the administrator.");} return saved;}
}
