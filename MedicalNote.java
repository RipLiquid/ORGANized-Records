package records;

import java.time.LocalDate;

// MedicalNote represents a dated entry such as a diagnosis or treatment note
public class MedicalNote implements Savable {
    private final LocalDate date;
    private final String note;

    // Construct a MedicalNote with a specific date and text
    public MedicalNote(LocalDate date, String note) {
        this.date = date;
        this.note = note;
    }
    
    // Return the date of this note
    public LocalDate getDate() {
        return date;
    }

    // Return the text content of this note
    public String getNote() {
        return note;
    }

    @Override
    // Persistence is handled by RecordManager.
    public void save() {
    }

    @Override
    // Persistence is handled by RecordManager.
    public void load() {
    }

    @Override
    // Format the note as "YYYY-MM-DD" for date entry
    public String toString() {
        return date + ": " + note;
    }
}
