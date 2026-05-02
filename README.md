# 🏥 Hospital Management System

A full-stack Java web application built for VTU Internship Project.

## Tech Stack
- **Backend**: Spring Boot 3.2, Spring Security, JWT, Spring Data JPA, MySQL
- **Frontend**: React.js 18, Axios, React Router, React Toastify

## Features
- 🔐 JWT Authentication + Spring Security
- 🧑‍⚕️ Patient Management (Add, Edit, Delete, Search)
- 👨‍⚕️ Doctor Management (Add, Edit, Delete, Search by Specialization)
- 📅 Appointment Scheduling (Book, Update Status, Cancel)
- 🧾 Billing System (Generate Bills, Mark as Paid)
- 📊 Dashboard with live counts
- ⚠️ Global Exception Handling

## Default Login Credentials
| Username | Password   | Role  |
|----------|------------|-------|
| admin    | admin123   | ADMIN |
| doctor1  | doctor123  | DOCTOR|

## How to Run

### Backend
1. Install MySQL and create database: `hospital_db` (auto-created)
2. Update `src/main/resources/application.properties` — set your MySQL password
3. Run: `mvn spring-boot:run`
4. Runs on: http://localhost:8081

### Frontend
1. `cd frontend`
2. `npm install`
3. `npm start`
4. Opens at: http://localhost:3000

## Project Structure
```
backend/
  src/main/java/com/hospital/
    controller/   → REST API endpoints
    service/      → Business logic
    model/        → JPA Entities
    repository/   → Database queries
    security/     → JWT Filter, JwtUtil, UserDetailsService
    config/       → SecurityConfig, DataInitializer
    exception/    → GlobalExceptionHandler
    dto/          → LoginRequest, LoginResponse
frontend/
  src/
    pages/        → Login, Dashboard, Patients, Doctors, Appointments, Billing
    components/   → Layout (Sidebar + Topbar)
    services/     → api.js (Axios with JWT interceptor)
```
