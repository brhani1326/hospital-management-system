package com.hospital.controller;

import com.hospital.model.*;
import com.hospital.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bills")
public class BillController {

    @Autowired
    private BillRepository billRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @GetMapping
    public List<Bill> getAllBills() {
        return billRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Bill> getBillById(@PathVariable Long id) {
        return billRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createBill(@RequestBody BillRequest req) {
        Patient patient = patientRepository.findById(req.getPatientId()).orElse(null);
        Doctor doctor = req.getDoctorId() != null ? doctorRepository.findById(req.getDoctorId()).orElse(null) : null;

        if (patient == null) {
            return ResponseEntity.badRequest().body("Invalid patient ID");
        }

        double total = (req.getConsultationFee() != null ? req.getConsultationFee() : 0)
                     + (req.getMedicineCost() != null ? req.getMedicineCost() : 0)
                     + (req.getTestCharges() != null ? req.getTestCharges() : 0);

        Bill bill = Bill.builder()
                .patient(patient)
                .doctor(doctor)
                .consultationFee(req.getConsultationFee())
                .medicineCost(req.getMedicineCost())
                .testCharges(req.getTestCharges())
                .totalAmount(total)
                .paymentStatus("PENDING")
                .build();

        return ResponseEntity.ok(billRepository.save(bill));
    }

    @PutMapping("/{id}/pay")
    public ResponseEntity<?> markAsPaid(@PathVariable Long id) {
        return billRepository.findById(id).map(bill -> {
            bill.setPaymentStatus("PAID");
            return ResponseEntity.ok(billRepository.save(bill));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteBill(@PathVariable Long id) {
        if (!billRepository.existsById(id)) return ResponseEntity.notFound().build();
        billRepository.deleteById(id);
        return ResponseEntity.ok("Bill deleted");
    }

    @GetMapping("/count")
    public Long countBills() {
        return billRepository.count();
    }

    public static class BillRequest {
        private Long patientId;
        private Long doctorId;
        private Double consultationFee;
        private Double medicineCost;
        private Double testCharges;

        public Long getPatientId() { return patientId; }
        public void setPatientId(Long patientId) { this.patientId = patientId; }
        public Long getDoctorId() { return doctorId; }
        public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }
        public Double getConsultationFee() { return consultationFee; }
        public void setConsultationFee(Double v) { this.consultationFee = v; }
        public Double getMedicineCost() { return medicineCost; }
        public void setMedicineCost(Double v) { this.medicineCost = v; }
        public Double getTestCharges() { return testCharges; }
        public void setTestCharges(Double v) { this.testCharges = v; }
    }
}
