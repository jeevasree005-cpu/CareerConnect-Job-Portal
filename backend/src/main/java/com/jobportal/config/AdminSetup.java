package com.jobportal.config;
import com.jobportal.model.*; import com.jobportal.repository.UserRepository; import org.springframework.boot.CommandLineRunner; import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import com.jobportal.model.Role; import org.springframework.security.crypto.password.PasswordEncoder;
@Configuration public class AdminSetup {
 @Bean CommandLineRunner setupAdmin(UserRepository users,PasswordEncoder encoder){return args->{String email=System.getenv("ADMIN_EMAIL"), password=System.getenv("ADMIN_PASSWORD");if(email!=null&&password!=null&&password.length()>=12&&users.findByEmail(email.toLowerCase()).isEmpty()){User u=new User();u.setName("Administrator");u.setEmail(email.toLowerCase());u.setPassword(encoder.encode(password));u.setRole(Role.ADMIN);users.save(u);}};}
}
