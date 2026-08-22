package records;

import java.time.LocalDate;
import java.util.Scanner;

// MainMenu provides a console interface for user actions
public class MainMenu {
    private final RecordManager manager;
    private final Scanner scanner;

    public MainMenu(RecordManager manager) {
        this.manager = manager;
        this.scanner = new Scanner(System.in);
    }
   
    // Display options and handle user input
    public void show() {
        while (true) {
            System.out.println("\n--- ORGANized Records ---");
            System.out.println("1. Add Patient");
            System.out.println("2. View Patient");
            System.out.println("3. Delete Patient");
            System.out.println("4. Undo Delete");
            System.out.println("5. Add Medical Note");
            System.out.println("6. Exit");
            System.out.print("Choose an option: ");
            String choice = scanner.nextLine().trim();
            if (choice.equals("1")) {
                addPatientFlow();
            } else if (choice.equals("2")) {
                viewPatientFlow();
            } else if (choice.equals("3")) {
                deletePatientFlow();
            } else if (choice.equals("4")) {
                manager.undoDelete();
                System.out.println("Undo complete.");
            } else if (choice.equals("5")) {
                addNoteFlow();
            } else if (choice.equals("6")) {
                manager.save();
                System.out.println("Goodbye!");
                return;
            } else {
                System.out.println("Invalid option.");
            }
        }
    }

    // Prompt for new patient details and enforce the required field lengths.
    private void addPatientFlow() {
        String hcn;
        do {
            System.out.print("Enter patient's health card number (10 characters): ");
            hcn = scanner.nextLine().trim();
            if (hcn.length() != 10) {
                System.out.println("Incorrect amount of characters, try again.");
            }
        } while (hcn.length() != 10);

        System.out.print("Enter Name: ");
        String name = scanner.nextLine().trim();
        System.out.print("Enter Age: ");
        int age;
        while (true) {
            System.out.print("Enter Age: ");
            try {
                age = Integer.parseInt(scanner.nextLine().trim());
                if (age >= 0) break;
            } catch (NumberFormatException e) {
                // Ask again for malformed numeric input.
            }
            System.out.println("Enter a valid non-negative age.");
        }

        String contact;
        do {
            System.out.print("Enter Contact Info (10-digit phone number): ");
            contact = scanner.nextLine().trim();
            if (contact.length() != 10) {
                System.out.println("Incorrect amount of characters, try again.");
            }
        } while (contact.length() != 10);

        try {
            manager.addPatient(new Patient(hcn, name, age, contact));
            System.out.println("Patient added and saved.");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }

    // Prompt for HCN and display patient record and notes
    private void viewPatientFlow() {
        System.out.print("Enter patient's health card number: ");
        String hcn = scanner.nextLine().trim();
        Patient p = manager.findPatientByHealthCardNumber(hcn);
        if (p != null) {
            System.out.println("Patient: " + p);
            if (p.getNotes().isEmpty()) System.out.println("No notes.");
            else {
                System.out.println("Notes:");
                for (MedicalNote n : p.getNotes()) System.out.println("  - " + n);
            }
        } else {
            System.out.println("Not found.");
        }
    }

    // Prompt for HCN and delete the patient record
    private void deletePatientFlow() {
        System.out.print("Enter patient's health card number to delete: ");
        String hcn = scanner.nextLine().trim();
        manager.deletePatient(hcn);
        System.out.println("Deletion recorded in file.");
    }

    // Prompt for HCN and add a note to that patient
    private void addNoteFlow() {
        System.out.print("Enter patient's health card number: ");
        String hcn = scanner.nextLine().trim();
        Patient p = manager.findPatientByHealthCardNumber(hcn);
        if (p != null) {
            System.out.print("Enter note date (YYYY-MM-DD): ");
            LocalDate date;
            try {
                date = LocalDate.parse(scanner.nextLine().trim());
            } catch (java.time.format.DateTimeParseException e) {
                System.out.println("Invalid date.");
                return;
            }
            System.out.print("Enter note: ");
            String text = scanner.nextLine().trim();
            p.addNote(new MedicalNote(date, text));
            manager.save();
            System.out.println("Note added.");
        } else {
            System.out.println("Patient not found.");
        }
    }
}
