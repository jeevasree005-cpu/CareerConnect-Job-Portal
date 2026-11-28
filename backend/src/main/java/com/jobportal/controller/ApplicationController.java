
package com.jobportal.controller;

import com.jobportal.model.*;
import com.jobportal.repository.*;
import com.jobportal.service.NotificationService;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.core.io.Resource;
import org.springframework.core.io.FileSystemResource;

import java.nio.file.*;
import java.util.*;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final NotificationService notifications;
    private final ApplicationRepository apps;
    private final JobRepository jobs;

    @Value("${app.upload-dir}")
    private String uploadDir;

    public ApplicationController(
            ApplicationRepository a,
            JobRepository j,
            NotificationService n) {

        apps = a;
        jobs = j;
        notifications = n;
    }

    @PostMapping(
        value = "/job/{jobId}",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public JobApplication apply(
            @PathVariable Long jobId,
            @AuthenticationPrincipal User user,
            @RequestPart("resume") MultipartFile file)
            throws Exception {

        candidate(user);

        Job job = jobs.findById(jobId).orElseThrow();

        if (!Boolean.TRUE.equals(job.getCompany().getVerified())) throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Company not verified");
        if (file.isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Resume is required"
            );
        }

        String name = Objects.requireNonNull(
            file.getOriginalFilename()
        ).replaceAll("[^a-zA-Z0-9._-]", "_");

        String lowerName = name.toLowerCase(Locale.ROOT);

        if (!(lowerName.endsWith(".pdf")
                || lowerName.endsWith(".doc")
                || lowerName.endsWith(".docx"))) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Only PDF, DOC or DOCX files are allowed"
            );
        }

        if (apps.existsByJobAndCandidate(job, user)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Already applied"
            );
        }

        Path dir = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize();

        Files.createDirectories(dir);

        String stored = UUID.randomUUID() + "_" + name;

        try (var input = file.getInputStream()) {
            Files.copy(
                input,
                dir.resolve(stored),
                StandardCopyOption.REPLACE_EXISTING
            );
        }

        JobApplication a = new JobApplication();

        a.setJob(job);
        a.setCandidate(user);
        a.setResumePath(stored);

        apps.save(a);

        notifications.send(
            user,
            "Application submitted for " + job.getTitle()
        );

        notifications.send(
            job.getRecruiter(),
            "New application for " + job.getTitle()
                + " from " + user.getName()
        );

        return a;
    }

    @GetMapping("/my")
    public List<JobApplication> mine(
            @AuthenticationPrincipal User user) {

        candidate(user);

        return apps.findByCandidate(user);
    }

    @GetMapping("/{id}/resume")
    public ResponseEntity<Resource> downloadResume(
            @PathVariable Long id,
            @AuthenticationPrincipal User user)
            throws Exception {

        recruiter(user);

        JobApplication a = apps.findById(id).orElseThrow();

        if (!a.getJob().getRecruiter().getId()
                .equals(user.getId())) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN
            );
        }

        Path dir = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize();

        Path path = dir.resolve(a.getResumePath())
                .normalize();

        if (!path.startsWith(dir) || !Files.isRegularFile(path)) {

            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND
            );
        }

        Resource resource = new FileSystemResource(path);

        return ResponseEntity.ok()
                .header(
                    HttpHeaders.CONTENT_DISPOSITION,
                    ContentDisposition.attachment()
                        .filename(a.getResumePath())
                        .build()
                        .toString()
                )
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(resource);
    }

    @GetMapping("/recruiter")
    public List<JobApplication> recruiterApps(
            @AuthenticationPrincipal User user) {

        recruiter(user);

        return apps.findByJobRecruiter(user);
    }

    @PatchMapping("/{id}/status")
    public JobApplication status(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, String> body) {

        recruiter(user);

        JobApplication a = apps.findById(id).orElseThrow();

        if (!a.getJob().getRecruiter().getId()
                .equals(user.getId())) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN
            );
        }

        try {
            a.setStatus(
                ApplicationStatus.valueOf(body.get("status"))
            );
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid application status"
            );
        }

        apps.save(a);

        notifications.send(
            a.getCandidate(),
            "Application for " + a.getJob().getTitle()
                + ": " + a.getStatus()
        );

        return a;
    }

    private void candidate(User u) {

        if (u == null || u.getRole() != Role.CANDIDATE) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN
            );
        }
    }

    private void recruiter(User u) {

        if (u == null || u.getRole() != Role.RECRUITER) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN
            );
        }
    }
}
