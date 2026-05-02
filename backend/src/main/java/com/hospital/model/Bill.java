package com.hospital.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "bills")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Bill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne
    @JoinColumn(name = "doctor_id")
    private Doctor doctor;

    private Double consultationFee;
    private Double medicineCost;
    private Double testCharges;
    private Double totalAmount;
    private LocalDate billDate;
    private String paymentStatus; // PAID, PENDING

    @PrePersist
    public void prePersist() {
        if (billDate == null) {
            billDate = LocalDate.now();
        }
        if (paymentStatus == null) {
            paymentStatus = "PENDING";
        }
        if (totalAmount == null) {
            totalAmount = (consultationFee != null ? consultationFee : 0)
                        + (medicineCost != null ? medicineCost : 0)
                        + (testCharges != null ? testCharges : 0);
        }
    }
}
