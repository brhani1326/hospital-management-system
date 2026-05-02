package com.hospital.controller;

import com.hospital.model.*;
import com.hospital.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @GetMapping
    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Appointment> getAppointmentById(@PathVariable Long id) {
        return appointmentRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createAppointment(@RequestBody AppointmentRequest req) {
        Patient patient = patientRepository.findById(req.getPatientId()).orElse(null);
        Doctor doctor = doctorRepository.findById(req.getDoctorId()).orElse(null);

        if (patient == null || doctor == null) {
            return ResponseEntity.badRequest().body("Invalid patient or doctor ID");
        }

        Appointment appointment = Appointment.builder()
                .patient(patient)
                .doctor(doctor)
                .appointmentDate(req.getAppointmentDate())
                .appointmentTime(req.getAppointmentTime())
                .reason(req.getReason())
                .status("SCHEDULED")
                .build();

        return ResponseEntity.ok(appointmentRepository.save(appointment));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestParam String status) {
        return appointmentRepository.findById(id).map(appt -> {
            appt.setStatus(status);
            return ResponseEntity.ok(appointmentRepository.save(appt));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAppointment(@PathVariable Long id) {
        if (!appointmentRepository.existsById(id)) return ResponseEntity.notFound().build();
        appointmentRepository.deleteById(id);
        return ResponseEntity.ok("Deleted successfully");
    }

    @GetMapping("/count")
    public Long countAppointments() {
        return appointmentRepository.count();
    }

    public static class AppointmentRequest {
        private Long patientId;
        private Long doctorId;
        private java.time.LocalDate appointmentDate;
        private java.time.LocalTime appointmentTime;
        private String reason;

        public Long getPatientId() { return patientId; }
        public void setPatientId(Long patientId) { this.patientId = patientId; }
        public Long getDoctorId() { return doctorId; }
        public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }
        public java.time.LocalDate getAppointmentDate() { return appointmentDate; }
        public void setAppointmentDate(java.time.LocalDate d) { this.appointmentDate = d; }
        public java.time.LocalTime getAppointmentTime() { return appointmentTime; }
        public void setAppointmentTime(java.time.LocalTime t) { this.appointmentTime = t; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
    }
}
