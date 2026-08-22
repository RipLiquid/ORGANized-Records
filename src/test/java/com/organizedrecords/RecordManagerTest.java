package com.organizedrecords;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class RecordManagerTest {

    @Test
    void testAddPatient() {
        RecordManager manager = new RecordManager();

        Patient patient = new Patient(
                "1001",
                "John",
                25,
                "4165551234"
        );

        manager.addPatient(patient);

        assertEquals(
                1,
                manager.getRecords().size()
        );
    }

    @Test
    void testFindPatientById() {
        RecordManager manager = new RecordManager();

        Patient patient = new Patient(
                "1001",
                "John",
                25,
                "4165551234"
        );

        manager.addPatient(patient);

        Patient result = manager.findPatientById("1001");

        assertNotNull(result);

        assertEquals(
                "John",
                result.getName()
        );
    }

    @Test
    void testDeletePatient() {
        RecordManager manager = new RecordManager();

        Patient patient = new Patient(
                "1001",
                "John",
                25,
                "4165551234"
        );

        manager.addPatient(patient);

        boolean deleted = manager.deletePatient("1001");

        assertTrue(deleted);

        assertNull(
                manager.findPatientById("1001")
        );
    }

    @Test
    void testUpdatePatient() {
        RecordManager manager = new RecordManager();

        Patient patient = new Patient(
                "1001",
                "John",
                25,
                "4165551234"
        );

        manager.addPatient(patient);

        manager.updatePatient(
                "1001",
                "John Smith",
                26,
                "6475559876"
        );

        Patient result = manager.findPatientById("1001");

        assertEquals(
                "John Smith",
                result.getName()
        );

        assertEquals(
                26,
                result.getAge()
        );
    }
}