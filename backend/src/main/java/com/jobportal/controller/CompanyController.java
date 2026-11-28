package com.jobportal.controller;
import com.jobportal.model.*;
import com.jobportal.repository.CompanyRepository;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController @RequestMapping("/api/companies")
public class CompanyController {
 private final CompanyRepository companies;
 public CompanyController(CompanyRepository c){companies=c;}
 public record CompanyRequest(String name,String description,String website,String location,String registrationNumber,String officialEmail){}
 @PostMapping public Company create(@AuthenticationPrincipal User user,@RequestBody CompanyRequest r){
  if(user.getRole()!=Role.RECRUITER) throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN);
  Company c=companies.findByRecruiter(user).orElse(new Company());c.setRecruiter(user);c.setName(r.name());c.setDescription(r.description());c.setWebsite(r.website());c.setLocation(r.location());c.setRegistrationNumber(r.registrationNumber());c.setOfficialEmail(r.officialEmail());c.setVerified(false);return companies.save(c);
 }
 @GetMapping("/me") public Company mine(@AuthenticationPrincipal User user){return companies.findByRecruiter(user).orElseThrow();}
}
