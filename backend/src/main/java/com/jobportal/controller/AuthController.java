package com.jobportal.controller;
import com.jobportal.model.*;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.JwtService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController @RequestMapping("/api/auth")
public class AuthController {
 private final UserRepository users; private final PasswordEncoder encoder; private final JwtService jwt;
 public AuthController(UserRepository u,PasswordEncoder e,JwtService j){users=u;encoder=e;jwt=j;}
 public record RegisterRequest(@NotBlank String name,@Email String email,@Size(min=8) String password,Role role){}
 public record LoginRequest(@Email String email,@NotBlank String password){}
 @PostMapping("/register") public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest r){
  if(users.findByEmail(r.email()).isPresent()) return ResponseEntity.badRequest().body(Map.of("message","Email already registered"));
  if(r.role()==null || r.role()==Role.ADMIN) return ResponseEntity.badRequest().body(Map.of("message","Role is required"));
  User u=new User();u.setName(r.name());u.setEmail(r.email().toLowerCase());u.setPassword(encoder.encode(r.password()));u.setRole(r.role());users.save(u);
  return ResponseEntity.ok(authResponse(u));
 }
 @PostMapping("/login") public ResponseEntity<?> login(@RequestBody LoginRequest r){
  var u=users.findByEmail(r.email().toLowerCase()).orElse(null);
  if(u==null||!encoder.matches(r.password(),u.getPassword())) return ResponseEntity.status(401).body(Map.of("message","Invalid email or password"));
  return ResponseEntity.ok(authResponse(u));
 }
 private Map<String,Object> authResponse(User u){return Map.of("token",jwt.generate(u.getEmail(),u.getRole().name()),"id",u.getId(),"name",u.getName(),"email",u.getEmail(),"role",u.getRole());}
}
