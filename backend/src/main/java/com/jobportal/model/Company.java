package com.jobportal.model;
import jakarta.persistence.*;
import lombok.*;
@Entity @Getter @Setter @NoArgsConstructor
public class Company {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false) private String name;
 @Column(length=2000) private String description;
 private String website;
 private String location;
 private String registrationNumber;
 private String officialEmail;
 private Boolean verified=false;
 @OneToOne(optional=false) private User recruiter;
}
