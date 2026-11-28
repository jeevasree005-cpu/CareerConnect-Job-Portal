# CareerConnect – Job Portal

## Project Overview

CareerConnect is a full-stack job portal designed to connect job seekers and recruiters through a secure and user-friendly platform. The application provides separate workflows for candidates, recruiters, and administrators, supporting recruitment activities from job posting to candidate selection.

## Key Features

### Candidate Module
- Candidate registration and secure login
- Candidate profile management
- Job search and filtering
- Resume upload and resume builder
- Online job application
- Application status tracking
- In-app notifications

### Recruiter Module
- Recruiter registration and secure login
- Company profile management
- Job posting, editing, and management
- Candidate application review
- Candidate profile and resume viewing
- Candidate shortlisting and selection
- Application status updates
- Recruitment dashboard

### Admin Module
- Separate administrator login
- Admin dashboard
- Company approval management
- User and recruitment platform management

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite, HTML, CSS, JavaScript |
| Backend | Java 17, Spring Boot |
| Database | MySQL 8 |
| Authentication | JWT, Spring Security |
| ORM | Spring Data JPA, Hibernate |
| API | REST API |
| Build Tools | Maven, npm |
| Version Control | Git, GitHub |
| Development Environment | Visual Studio Code |

## System Architecture

React Frontend → REST API → Spring Boot Backend → MySQL Database

## Project Structure

```text
CareerConnect/
├── backend/
│   ├── src/
│   └── pom.xml
├── frontend/
│   ├── src/
│   └── package.json
├── database/
│   └── schema.sql
├── .gitignore
└── README.md
```

## Prerequisites

- Java JDK 17
- Apache Maven
- Node.js and npm
- MySQL Server 8
- Git
- Visual Studio Code

## Installation and Setup

### 1. Database Configuration

Open MySQL Workbench and execute:

```sql
CREATE DATABASE IF NOT EXISTS jobportal;
USE jobportal;
```

The database structure is available in `database/schema.sql`. Spring Data JPA also supports automatic table creation and updates for local development.

### 2. Backend Configuration

Open a Windows CMD terminal inside the project directory.

```cmd
cd backend
set "DB_USERNAME=root"
set "DB_PASSWORD=YOUR_MYSQL_PASSWORD"
set "JWT_SECRET=YOUR_PRIVATE_RANDOM_SECRET"
mvn spring-boot:run
```

Replace the placeholders with your own credentials. Use a secure random JWT secret of at least 32 bytes.

Backend URL:

http://localhost:8080

### 3. Frontend Configuration

Open another CMD terminal inside the project directory.

```cmd
cd frontend
npm ci
npm run dev -- --port 5180 --strictPort
```

Frontend URL:

http://127.0.0.1:5180

### 4. Administrator Configuration

To create an initial administrator, configure the following environment variables before starting the backend:

```cmd
set "ADMIN_EMAIL=YOUR_ADMIN_EMAIL"
set "ADMIN_PASSWORD=YOUR_ADMIN_PASSWORD"
```

The administrator password must contain at least 12 characters.

Admin Login:

http://127.0.0.1:5180/admin/login

## Demonstration Workflow

1. Register a recruiter account.
2. Create a company profile.
3. Approve the company through the administrator workflow.
4. Publish job vacancies.
5. Register a candidate account.
6. Complete the candidate profile.
7. Search for suitable jobs and submit applications.
8. Review applications through the recruiter dashboard.
9. Update candidate application status.
10. View application status and notifications.

## Database Tables

- users
- candidate_profile
- company
- job
- job_applications
- notification

The repository includes the database schema only. Demonstration records can be created using the application interface.

## Notification System

The application supports in-app notifications for recruitment activities. Optional email notifications can be configured using Gmail SMTP environment variables.

```cmd
set "MAIL_USERNAME=YOUR_EMAIL"
set "MAIL_APP_PASSWORD=YOUR_APP_PASSWORD"
```

## Security

- JWT-based authentication
- Role-based access control
- Password hashing
- Protected REST API endpoints
- Environment-based credential configuration
- Separation of candidate, recruiter, and administrator workflows

Database passwords, JWT secrets, administrator credentials, uploaded resumes, and private database records are excluded from the repository.

## Testing

The project has undergone local functional testing covering registration, authentication, job management, application submission, recruitment workflows, and notifications.

## Deployment

The application is configured for local deployment. Future cloud deployment can be implemented using AWS Elastic Beanstalk, Amazon RDS, Amazon S3, and CloudFront.

## Future Enhancements

- Advanced job recommendation system
- Automated interview scheduling
- Recruitment analytics
- Cloud-based resume storage
- Enhanced email verification and password recovery

## Developed By

Jeevasree