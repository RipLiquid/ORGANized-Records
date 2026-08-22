package records;

import java.time.LocalDate;
import java.util.Base64;
import java.util.LinkedList;

// Patient represents personal information plus a list of medical notes
public class Patient implements Savable {
    
    // Ontario health card number
    private final String healthCardNumber; 
    
    // Patient name
    private final String name; 
    
    // Patient age
    private final int age; // patient age
    
    // Patient contact phone
    private final String contactInfo; // patient contact phone
    
    // List of MedicalNote entries
    private final LinkedList<MedicalNote> notes;

    // Construct a Patient record
    public Patient(String healthCardNumber, String name, int age, String contactInfo) {
        this.healthCardNumber = healthCardNumber;
        this.name = name;
        this.age = age;
        this.contactInfo = contactInfo;
        this.notes = new LinkedList<>();
    }

    // Return the health card number
    public String getHealthCardNumber() {
        return healthCardNumber;
    }

    // Return the patient's name
    public String getName() {
        return name;
    }

    // Return the patient's age
    public int getAge() {
        return age;
    }

    // Return the patient's contact information
    public String getContactInfo() {
        return contactInfo;
    }

     // Add a MedicalNote to this patient's history
    public void addNote(MedicalNote note) {
        if (note == null) throw new IllegalArgumentException("Medical note cannot be null.");
        notes.add(note);
    }

    // Return all notes for this patient
    public LinkedList<MedicalNote> getNotes() {
        return notes;
    }

    String toStorageString() {
        StringBuilder result = new StringBuilder(toString());
        for (MedicalNote note : notes) {
            String encodedText = Base64.getEncoder().encodeToString(note.getNote().getBytes(java.nio.charset.StandardCharsets.UTF_8));
            result.append('|').append(note.getDate()).append(',').append(encodedText);
        }
        return result.toString();
    }

    static Patient fromStorageParts(String[] parts) {
        if (parts.length < 4) return null;
        Patient patient = new Patient(parts[0], parts[1], Integer.parseInt(parts[2]), parts[3]);
        for (int index = 4; index < parts.length; index++) {
            String[] noteParts = parts[index].split(",", 2);
            if (noteParts.length != 2) continue;
            LocalDate date = LocalDate.parse(noteParts[0]);
            String text = new String(Base64.getDecoder().decode(noteParts[1]), java.nio.charset.StandardCharsets.UTF_8);
            patient.addNote(new MedicalNote(date, text));
        }
        return patient;
    }

    @Override
    public void save() {
    }

    @Override
    public void load() {
    }

    @Override
    // Lists patient's information as "Health Card Number|Name|Age|Contact"
    public String toString() {
        return healthCardNumber + "|" + name + "|" + age + "|" + contactInfo;
    }
}
