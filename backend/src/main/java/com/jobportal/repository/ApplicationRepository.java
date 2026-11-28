package com.jobportal.repository;
import com.jobportal.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface ApplicationRepository extends JpaRepository<JobApplication,Long> {
 List<JobApplication> findByCandidate(User candidate);
 List<JobApplication> findByJobRecruiter(User recruiter);
 boolean existsByJobAndCandidate(Job job, User candidate);
}
