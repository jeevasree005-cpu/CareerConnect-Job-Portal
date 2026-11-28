package com.jobportal.controller;
import com.jobportal.model.*; import com.jobportal.repository.*; import org.springframework.web.bind.annotation.*; import org.springframework.security.core.annotation.AuthenticationPrincipal; import org.springframework.web.server.ResponseStatusException; import org.springframework.http.HttpStatus;
@RestController @RequestMapping("/api/profiles")
public class ProfileController {
 private final CandidateProfileRepository profiles; private final ApplicationRepository apps;
 public ProfileController(CandidateProfileRepository p, ApplicationRepository a){profiles=p;apps=a;}
 private void candidate(User u){if(u==null||u.getRole()!=Role.CANDIDATE)throw new ResponseStatusException(HttpStatus.FORBIDDEN);}
 @GetMapping("/me") public CandidateProfile mine(@AuthenticationPrincipal User u){candidate(u);return profiles.findById(u.getId()).orElse(new CandidateProfile());}
 @PutMapping("/me") public CandidateProfile save(@AuthenticationPrincipal User u,@RequestBody CandidateProfile p){candidate(u);p.setId(u.getId());return profiles.save(p);}
 @GetMapping("/application/{id}") public CandidateProfile view(@AuthenticationPrincipal User u,@PathVariable Long id){var a=apps.findById(id).orElseThrow();if(u==null||u.getRole()!=Role.RECRUITER||!a.getJob().getRecruiter().getId().equals(u.getId()))throw new ResponseStatusException(HttpStatus.FORBIDDEN);return profiles.findById(a.getCandidate().getId()).orElse(new CandidateProfile());}
}
