package com.organizedrecords;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

public class PatientTest {

    @Test
    void testAddNote() {
        Patient patient = new Patient(
                "3540766222",
                "Daniyal",
                18,
                "6479119413"
        );

        MedicalNote note = new MedicalNote(
                "2024-05-12",
                "Annual checkup"
        );

        patient.addNote(note);

        assertEquals(
                1,
                patient.getNotes().size()
        );
    }
}