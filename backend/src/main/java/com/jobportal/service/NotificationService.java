package com.jobportal.service;
import com.jobportal.model.*;
import com.jobportal.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.beans.factory.annotation.Value;
@Service public class NotificationService {
 private final NotificationRepository repo; private final JavaMailSender mail;
 @Value("${spring.mail.username:}") private String sender;
 @Value("${spring.mail.password:}") private String password;
 public NotificationService(NotificationRepository repo,JavaMailSender mail){this.repo=repo;this.mail=mail;}
 public void send(User user,String message){
  Notification n=new Notification();n.setRecipientId(user.getId());n.setMessage(message);n.setEmailStatus("NOT_CONFIGURED");repo.save(n);
  if(!sender.isBlank()&&!password.isBlank()){
   try{SimpleMailMessage m=new SimpleMailMessage();m.setFrom(sender);m.setTo(user.getEmail());m.setSubject("CareerConnect update");m.setText(message);mail.send(m);n.setEmailStatus("SENT");}catch(Exception e){n.setEmailStatus("FAILED");}repo.save(n);
  }
 }
}
