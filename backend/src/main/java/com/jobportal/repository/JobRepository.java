package com.jobportal.repository;
import com.jobportal.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import java.util.List;
public interface JobRepository extends JpaRepository<Job,Long>, JpaSpecificationExecutor<Job> { List<Job> findByRecruiter(User recruiter); }
