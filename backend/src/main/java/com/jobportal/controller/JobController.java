package com.jobportal.controller;
import com.jobportal.model.*;
import com.jobportal.repository.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController @RequestMapping("/api/jobs")
public class JobController {
 private final JobRepository jobs; private final CompanyRepository companies;
 public JobController(JobRepository j,CompanyRepository c){jobs=j;companies=c;}
 public record JobRequest(String title,String description,String skills,String location,Double minSalary,Double maxSalary,EmploymentType employmentType){}
 @GetMapping public List<Job> search(@RequestParam(required=false) String skill,@RequestParam(required=false) String location,@RequestParam(required=false) EmploymentType employmentType,@RequestParam(required=false) Double minSalary,@RequestParam(required=false) Double maxSalary){
  Specification<Job> spec=(root,q,cb)->cb.isTrue(root.get("company").get("verified"));
  if(skill!=null&&!skill.isBlank()) spec=spec.and((r,q,cb)->cb.like(cb.lower(r.get("skills")),"%"+skill.toLowerCase()+"%"));
  if(location!=null&&!location.isBlank()) spec=spec.and((r,q,cb)->cb.like(cb.lower(r.get("location")),"%"+location.toLowerCase()+"%"));
  if(employmentType!=null) spec=spec.and((r,q,cb)->cb.equal(r.get("employmentType"),employmentType));
  if(minSalary!=null) spec=spec.and((r,q,cb)->cb.greaterThanOrEqualTo(r.get("maxSalary"),minSalary));
  if(maxSalary!=null) spec=spec.and((r,q,cb)->cb.lessThanOrEqualTo(r.get("minSalary"),maxSalary));
  return jobs.findAll(spec);
 }
 @GetMapping("/mine") public List<Job> mine(@AuthenticationPrincipal User u){recruiter(u);return jobs.findByRecruiter(u);}
 @GetMapping("/{id}") public Job one(@PathVariable Long id){return jobs.findById(id).filter(j->Boolean.TRUE.equals(j.getCompany().getVerified())).orElseThrow(()->new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND));}
 @PostMapping public Job create(@AuthenticationPrincipal User user,@RequestBody JobRequest r){
  recruiter(user); Company c=companies.findByRecruiter(user).orElseThrow(()->new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST,"Create company profile first"));
  if(!Boolean.TRUE.equals(c.getVerified()))throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN,"Company approval required");
  Job j=new Job();fill(j,r);j.setRecruiter(user);j.setCompany(c);return jobs.save(j);
 }
 @PutMapping("/{id}") public Job update(@PathVariable Long id,@AuthenticationPrincipal User user,@RequestBody JobRequest r){
  recruiter(user);Job j=owned(id,user);fill(j,r);return jobs.save(j);
 }
 @DeleteMapping("/{id}") public Map<String,String> delete(@PathVariable Long id,@AuthenticationPrincipal User user){recruiter(user);jobs.delete(owned(id,user));return Map.of("message","Job deleted");}
 private void fill(Job j,JobRequest r){if(r.minSalary()==null||r.maxSalary()==null||!Double.isFinite(r.minSalary())||!Double.isFinite(r.maxSalary())||r.minSalary()<0||r.maxSalary()<r.minSalary())throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST,"Enter a valid salary range");j.setTitle(r.title());j.setDescription(r.description());j.setSkills(r.skills());j.setLocation(r.location());j.setMinSalary(r.minSalary());j.setMaxSalary(r.maxSalary());j.setEmploymentType(r.employmentType());}
 private void recruiter(User u){if(u==null||u.getRole()!=Role.RECRUITER)throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN);}
 private Job owned(Long id,User u){Job j=jobs.findById(id).orElseThrow();if(!j.getRecruiter().getId().equals(u.getId()))throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN);return j;}
}
