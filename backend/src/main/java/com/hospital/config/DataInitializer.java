package com.hospital.config;

import com.hospital.model.*;
import com.hospital.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(PatientRepository patientRepo,
                                      DoctorRepository doctorRepo) {
        return args -> {
            if (doctorRepo.count() == 0) {
                doctorRepo.save(Doctor.builder().name("Dr. Ramesh Kumar").specialization("Cardiology")
                        .phone("9876543210").email("ramesh@hospital.com")
                        .qualification("MBBS, MD").experience(12)
                        .availableDays("Mon-Fri").availableTime("9AM-5PM").build());
                doctorRepo.save(Doctor.builder().name("Dr. Sunita Rao").specialization("Neurology")
                        .phone("9876543211").email("sunita@hospital.com")
                        .qualification("MBBS, DM").experience(8)
                        .availableDays("Mon-Sat").availableTime("10AM-4PM").build());
                doctorRepo.save(Doctor.builder().name("Dr. Priya Mehta").specialization("Pediatrics")
                        .phone("9876543212").email("priya@hospital.com")
                        .qualification("MBBS, DCH").experience(6)
                        .availableDays("Tue-Sat").availableTime("11AM-6PM").build());
                System.out.println("✅ Sample doctors loaded!");
            }

            if (patientRepo.count() == 0) {
                patientRepo.save(Patient.builder().name("Arjun Sharma").age(35).gender("Male")
                        .phone("9845001234").email("arjun@gmail.com")
                        .address("123 MG Road, Bengaluru").bloodGroup("O+").build());
                patientRepo.save(Patient.builder().name("Kavya Nair").age(28).gender("Female")
                        .phone("9845001235").email("kavya@gmail.com")
                        .address("45 Jayanagar, Bengaluru").bloodGroup("A+").build());
                patientRepo.save(Patient.builder().name("Suresh Reddy").age(52).gender("Male")
                        .phone("9845001236").email("suresh@gmail.com")
                        .address("78 Koramangala, Bengaluru").bloodGroup("B+").build());
                System.out.println("✅ Sample patients loaded!");
            }
        };
    }
}
