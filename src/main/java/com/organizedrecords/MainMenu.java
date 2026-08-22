package com.organizedrecords;

import java.util.Scanner;

public class MainMenu {
    private RecordManager recordManager;

    private Scanner scanner;

    public MainMenu(RecordManager recordManager) {
        this.recordManager = recordManager;

        scanner = new Scanner(System.in);
    }

    public void display() {
        boolean running = true;

        while (running) {
            printMenu();

            String choice = scanner.nextLine();

            switch (choice) {
                case "1":
                    addPatient();
                    break;

                case "2":
                    viewRecords();
                    break;

                case "3":
                    searchPatient();
                    break;

                case "4":
                    updatePatient();
                    break;

                case "5":
                    deletePatient();
                    break;

                case "6":
                    addMedicalNote();
                    break;

                case "0":
                    recordManager.save();

                    System.out.println("Records saved.");
                    System.out.println("Goodbye.");

                    running = false;
                    break;

                default:
                    System.out.println("Invalid option.");
            }
        }
    }

    private void printMenu() {
        System.out.println();
        System.out.println("=== ORGANized Records ===");
        System.out.println("1. Add Patient");
        System.out.println("2. View Records");
        System.out.println("3. Search Patient");
        System.out.println("4. Update Patient");
        System.out.println("5. Delete Patient");
        System.out.println("6. Add Medical Note");
        System.out.println("0. Save and Exit");

        System.out.print("Enter choice: ");
    }

    private void addPatient() {
        System.out.print("Patient ID: ");
        String id = scanner.nextLine();

        System.out.print("Name: ");
        String name = scanner.nextLine();

        System.out.print("Age: ");
        int age = Integer.parseInt(scanner.nextLine());

        System.out.print("Contact: ");
        String contact = scanner.nextLine();

        Patient patient = new Patient(
                id,
                name,
                age,
                contact
        );

        recordManager.addPatient(patient);

        System.out.println("Patient added successfully.");
    }

    private void viewRecords() {
        if (recordManager.getRecords().isEmpty()) {
            System.out.println("No records found.");

            return;
        }

        for (Patient patient : recordManager.getRecords()) {
            System.out.println(patient);
        }
    }

    private void searchPatient() {
        System.out.print("Enter patient ID: ");

        String id = scanner.nextLine();

        Patient patient = recordManager.findPatientById(id);

        if (patient == null) {
            System.out.println("Patient not found.");

            return;
        }

        System.out.println(patient);

        if (patient.getNotes().isEmpty()) {
            System.out.println("No medical notes.");
        } else {
            System.out.println("Medical Notes:");

            for (MedicalNote note : patient.getNotes()) {
                System.out.println(note);
            }
        }
    }

    private void updatePatient() {
        System.out.print("Enter patient ID: ");

        String id = scanner.nextLine();

        Patient patient = recordManager.findPatientById(id);

        if (patient == null) {
            System.out.println("Patient not found.");

            return;
        }

        System.out.print("New name: ");
        String name = scanner.nextLine();

        System.out.print("New age: ");
        int age = Integer.parseInt(scanner.nextLine());

        System.out.print("New contact: ");
        String contact = scanner.nextLine();

        recordManager.updatePatient(
                id,
                name,
                age,
                contact
        );

        System.out.println("Patient updated.");
    }

    private void deletePatient() {
        System.out.print("Enter patient ID: ");

        String id = scanner.nextLine();

        boolean deleted = recordManager.deletePatient(id);

        if (deleted) {
            System.out.println("Patient deleted.");
        } else {
            System.out.println("Patient not found.");
        }
    }

    private void addMedicalNote() {
        System.out.print("Enter patient ID: ");

        String id = scanner.nextLine();

        Patient patient = recordManager.findPatientById(id);

        if (patient == null) {
            System.out.println("Patient not found.");

            return;
        }

        System.out.print("Date: ");
        String date = scanner.nextLine();

        System.out.print("Medical note: ");
        String noteText = scanner.nextLine();

        MedicalNote note = new MedicalNote(
                date,
                noteText
        );

        patient.addNote(note);

        System.out.println("Medical note added.");
    }
}