package records;

import java.io.*;
import java.util.LinkedList;
import java.util.Stack;

// RecordManager handles storage, retrieval, and undo for Patient records
public class RecordManager {
    private static final String FILE_NAME = "patients.txt";
    private final LinkedList<Patient> patients;
    private final Stack<DeletedPatient> undoStack;

    private static class DeletedPatient {
        private final Patient patient;
        private final int index;

        private DeletedPatient(Patient patient, int index) {
            this.patient = patient;
            this.index = index;
        }
    }

    // Load existing patient data
    public RecordManager() {
        patients = new LinkedList<>();
        undoStack = new Stack<>();
        loadFromFile();
    }

    public void save() {
        rewriteFile();
    }

    // Read patients from file into memory
    private void loadFromFile() {
        File file = new File(FILE_NAME);
        if (!file.exists()) return;
        try (BufferedReader br = new BufferedReader(new FileReader(file))) {
            String line;
            while ((line = br.readLine()) != null) {
                String[] parts = line.split("\\|");
                try {
                    Patient patient = Patient.fromStorageParts(parts);
                    if (patient != null && findPatientByHealthCardNumber(patient.getHealthCardNumber()) == null) {
                        patients.add(patient);
                    }
                } catch (IllegalArgumentException e) {
                    System.err.println("Skipping invalid patient record.");
                }
            }
        } catch (IOException e) {
            System.err.println("Failed to load patients: " + e.getMessage());
        }
    }

    // Add a patient in memory and append to file
    public void addPatient(Patient p) {
        if (p == null) throw new IllegalArgumentException("Patient cannot be null.");
        if (findPatientByHealthCardNumber(p.getHealthCardNumber()) != null) {
            throw new IllegalArgumentException("A patient with that health card number already exists.");
        }
        patients.add(p);
        appendToFile(p);
    }

    // Append patient data to the end of the file
    private void appendToFile(Patient p) {
        try (BufferedWriter bw = new BufferedWriter(new FileWriter(FILE_NAME, true))) {
            bw.write(p.toStorageString());
            bw.newLine();
        } catch (IOException e) {
            System.err.println("Failed to append patient: " + e.getMessage());
        }
    }

    // Find a patient by health card number
    public Patient findPatientByHealthCardNumber(String healthCardNumber) {
        if (healthCardNumber == null) return null;
        for (Patient p : patients) {
            if (p.getHealthCardNumber().equals(healthCardNumber)) {
                return p;
            }
        }
        return null;
    }

    // Delete a patient and rewrite file.
    public void deletePatient(String healthCardNumber) {
        Patient p = findPatientByHealthCardNumber(healthCardNumber);
        if (p != null) {
            int index = patients.indexOf(p);
            patients.remove(p);
            undoStack.push(new DeletedPatient(p, index));
            rewriteFile();
        }
    }

    // Rewrite the entire file from memory
    private void rewriteFile() {
        try (BufferedWriter bw = new BufferedWriter(new FileWriter(FILE_NAME))) {
            for (Patient p : patients) {
                bw.write(p.toStorageString());
                bw.newLine();
            }
        } catch (IOException e) {
            System.err.println("Failed to rewrite file: " + e.getMessage());
        }
    }

    // Undo the last delete by restoring the patient from the stack
    public void undoDelete() {
        if (!undoStack.isEmpty()) {
            DeletedPatient deleted = undoStack.pop();
            int restoreIndex = Math.min(deleted.index, patients.size());
            patients.add(restoreIndex, deleted.patient);
            rewriteFile();
        }
    }

    // Return all patients currently in memory
    public LinkedList<Patient> getAllPatients() {
        return new LinkedList<>(patients);
    }
}

