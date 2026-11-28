package com.jobportal.model;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
@Entity @Getter @Setter @NoArgsConstructor
public class Notification {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 private Long recipientId;
 @Column(length=2000) private String message;
 private boolean readFlag;
 private LocalDateTime createdAt=LocalDateTime.now();
 private String emailStatus;
}
