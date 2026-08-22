package records;
import java.time.LocalDate;

public class PatientTest {

    @Test
    public void testToStringAndGetters() {
        // Updated health card number, name, contact number—and age set to 18
        Patient p = new Patient("3540766222", "Daniyal", 18, "6479119413");
        assertEquals("3540766222", p.getHealthCardNumber());
        assertEquals("Daniyal", p.getName());
        assertEquals(18, p.getAge());
        assertEquals("6479119413", p.getContactInfo());

        String s = p.toString();
        // toString should include the patient's name
        assertTrue(s.contains("Daniyal"));
    }

    @Test
    public void testAddNote() {
        Patient p = new Patient("2222222222", "Dana", 50, "0987654321");
        MedicalNote note = new MedicalNote(LocalDate.of(2025, 6, 10), "Test note");
        p.addNote(note);

        assertEquals(1, p.getNotes().size());
        assertEquals(note, p.getNotes().get(0));
    }
}