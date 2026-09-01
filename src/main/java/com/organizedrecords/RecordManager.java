package com.organizedrecords;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.LinkedList;
import java.util.List;

public class RecordManager implements Savable {
    private LinkedList<Patient> records;

    private Path dataFile;

    public RecordManager() {
        records = new LinkedList<>();

        dataFile = Path.of("data", "patients.txt");
    }

    public void addPatient(Patient patient) {
        records.add(patient);
    }

    public Patient findPatientById(String id) {
        for (Patient patient : records) {
            if (patient.getId().equals(id)) {
                return patient;
            }
        }

        return null;
    }

    public boolean updatePatient(
            String id,
            String name,
            int age,
            String contact
    ) {
        Patient patient = findPatientById(id);

        if (patient == null) {
            return false;
        }

        patient.setName(name);
        patient.setAge(age);
        patient.setContact(contact);

        return true;
    }

    public boolean deletePatient(String id) {
        Patient patient = findPatientById(id);

        if (patient == null) {
            return false;
        }

        records.remove(patient);

        return true;
    }

    public List<Patient> getRecords() {
        return records;
    }

    @Override
    public void save() {
        try {
            Files.createDirectories(dataFile.getParent());

            List<String> lines = records.stream()
                    .map(patient ->
                            patient.getId()
                                    + "|"
                                    + patient.getName()
                                    + "|"
                                    + patient.getAge()
                                    + "|"
                                    + patient.getContact()
                    )
                    .toList();

            Files.write(
                    dataFile,
                    lines,
                    StandardOpenOption.CREATE,
                    StandardOpenOption.TRUNCATE_EXISTING
            );

        } catch (IOException e) {
            System.out.println("Error saving records.");
        }
    }

    @Override
    public void load() {
        records.clear();

        if (!Files.exists(dataFile)) {
            return;
        }

        try {
            List<String> lines = Files.readAllLines(dataFile);

            for (String line : lines) {
                if (line.isBlank()) {
                    continue;
                }

                String[] parts = line.split("\\|");

                if (parts.length != 4) {
                    continue;
                }

                String id = parts[0];
                String name = parts[1];
                int age = Integer.parseInt(parts[2]);
                String contact = parts[3];

                Patient patient = new Patient(
                        id,
                        name,
                        age,
                        contact
                );

                records.add(patient);
            }

        } catch (IOException e) {
            System.out.println("Error loading records.");

        } catch (NumberFormatException e) {
            System.out.println("Invalid patient data.");
        }
    }
}