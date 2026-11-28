package com.jobportal.model;
import jakarta.persistence.*; import lombok.*;
@Entity @Getter @Setter @NoArgsConstructor
public class CandidateProfile {
 @Id private Long id;
 private String headline, languages, portfolio;
 @Column(columnDefinition="TEXT") private String summary;
 @Lob @Column(columnDefinition="MEDIUMTEXT") private String photo, coverPhoto;
 private String phone, location, linkedin, github;
 @Column(columnDefinition="TEXT") private String education, skills;
 @Column(columnDefinition="TEXT") private String experience, projects, certifications;
}