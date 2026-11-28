package com.jobportal.model;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
@Entity @Table(name="job_applications", uniqueConstraints=@UniqueConstraint(columnNames={"job_id","candidate_id"}))
@Getter @Setter @NoArgsConstructor
public class JobApplication {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(optional=false) private Job job;
 @ManyToOne(optional=false) private User candidate;
 @Column(nullable=false) private String resumePath;
 @Enumerated(EnumType.STRING) private ApplicationStatus status=ApplicationStatus.PENDING;
 private LocalDateTime appliedAt=LocalDateTime.now();
}
