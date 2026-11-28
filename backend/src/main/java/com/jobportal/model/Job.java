package com.jobportal.model;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
@Entity @Getter @Setter @NoArgsConstructor
public class Job {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false) private String title;
 @Column(length=5000) private String description;
 @Column(length=1000) private String skills;
 private String location;
 private Double minSalary;
 private Double maxSalary;
 @Enumerated(EnumType.STRING) private EmploymentType employmentType;
 private LocalDateTime postedAt=LocalDateTime.now();
 @ManyToOne(optional=false) private User recruiter;
 @ManyToOne(optional=false) private Company company;
}
