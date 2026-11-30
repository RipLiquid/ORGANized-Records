# Object-oriented design

The project separates responsibilities across several Java classes.

### `Patient`

Represents an individual patient and stores:

- Patient ID
- Name
- Age
- Contact information
- Medical notes

Each `Patient` contains a collection of `MedicalNote` objects, demonstrating composition.

```java
private List<MedicalNote> notes = new ArrayList<>();
```

### `MedicalNote`

Represents a medical note associated with a patient.

Each note stores:

- Date
- Note contents

```java
public class MedicalNote {
    private String date;
    private String note;
}
```

### `RecordManager`

Manages the collection of patient records and provides operations for:

- Adding patients
- Searching by patient ID
- Updating patient information
- Deleting patients
- Saving records
- Loading records

Patient records are maintained using a `LinkedList`:

```java
private LinkedList<Patient> records = new LinkedList<>();
```

### `MainMenu`

Provides the command-line interface and handles user interaction with the record-management system.

### `Main`

Contains the application's entry point.

When the application starts, it creates a `RecordManager`, loads saved patient information, and launches the menu.

### `Savable`

Defines the persistence operations implemented by `RecordManager`.

```java
public interface Savable {
    void save();
    void load();
}
```
