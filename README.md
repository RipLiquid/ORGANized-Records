# ORGANized Records

<<<<<<< HEAD
ORGANized Records is a Java-based patient record management system created as an ICS4U1 Computer Science CPT project. It demonstrates object-oriented programming, Java collections, file persistence, Maven project organization, JUnit 5 testing, and automated CI with GitHub Actions.

> **Educational use only:** This application is not intended to store real medical information or be used in a clinical environment.

## Features

- Create patient records
- View all patient records
- Search for patients by ID
- Update patient information
- Delete patient records
- Add medical notes
- Save and load patient records from `data/patients.txt`
- JUnit 5 automated tests
- GitHub Actions CI on pushes and pull requests to `main`

## Technologies

- Java 17+
- Maven
- JUnit 5
- GitHub Actions
- `LinkedList`
- `ArrayList`
- Java File I/O
=======
ORGANized Records is a Java-based patient record management system developed to demonstrate object-oriented programming, data structures, file persistence, and unit testing through a practical record-management scenario.

The project was originally created as an **ICS4U1 Computer Science CPT**. It simulates a simple command-line system that allows a small medical practice to create, manage, search, and store patient records.


## Features

* Create new patient records
* View all stored patient records
* Search for patients by ID
* Update existing patient information
* Delete patient records
* Add medical notes to patients
* Save patient information between program sessions
* Load saved patient records when the program starts
* Text-based command-line interface
* Unit testing with JUnit 5

## Technologies

* **Java**
* **Maven**
* **JUnit 5**
* **Object-Oriented Programming**
* **Java Collections Framework**
* **LinkedList**
* **ArrayList**
* **Java File I/O**

## Object-Oriented Design

The project separates responsibilities across several classes.

### `Patient`

Represents an individual patient and stores:

* Patient ID
* Name
* Age
* Contact information
* Medical notes

Each `Patient` contains a collection of `MedicalNote` objects, demonstrating **composition**.

```java
private List<MedicalNote> notes = new ArrayList<>();
```

### `MedicalNote`

Represents a medical note associated with a patient.

Each note stores:

* Date
* Note contents

```java
public class MedicalNote {
    private String date;
    private String note;
}
```

### `RecordManager`

Manages the collection of patient records and provides operations for:

* Adding patients
* Searching by patient ID
* Updating patient information
* Deleting patients
* Saving records
* Loading records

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

This allows record persistence responsibilities to be defined through a simple interface.
>>>>>>> 660f9339d500f5c20d8a99a7cba4ced03aa2e14e

## Project Structure

```text
ORGANized-Records/
<<<<<<< HEAD
├── .github/
│   └── workflows/
│       └── ci.yml
├── data/
│   └── patients.txt
├── src/
│   ├── main/
│   │   └── java/com/organizedrecords/
│   │       ├── Main.java
│   │       ├── MainMenu.java
│   │       ├── MedicalNote.java
│   │       ├── Patient.java
│   │       ├── RecordManager.java
│   │       └── Savable.java
│   └── test/
│       └── java/com/organizedrecords/
│           ├── PatientTest.java
│           └── RecordManagerTest.java
=======
├── data/
│   └── patients.txt
│
├── src/
│   ├── main/
│   │   └── java/
│   │       └── com/
│   │           └── organizedrecords/
│   │               ├── Main.java
│   │               ├── MainMenu.java
│   │               ├── MedicalNote.java
│   │               ├── Patient.java
│   │               ├── RecordManager.java
│   │               └── Savable.java
│   │
│   └── test/
│       └── java/
│           └── com/
│               └── organizedrecords/
│                   ├── PatientTest.java
│                   └── RecordManagerTest.java
│
>>>>>>> 660f9339d500f5c20d8a99a7cba4ced03aa2e14e
├── .gitignore
├── pom.xml
└── README.md
```

## Running the Program

<<<<<<< HEAD
Open and run:
=======
### Requirements

* Java 17 or newer
* Maven

Check that Java is installed:

```bash
java -version
```

Check Maven:

```bash
mvn -version
```

### Run from VS Code or IntelliJ

Open:
>>>>>>> 660f9339d500f5c20d8a99a7cba4ced03aa2e14e

```text
src/main/java/com/organizedrecords/Main.java
```

<<<<<<< HEAD
You can run it directly from VS Code or IntelliJ.

If Maven is installed locally:

```bash
mvn clean test
mvn package
```

## Continuous Integration

The workflow at `.github/workflows/ci.yml` automatically runs on every push and pull request to `main`.

It:

1. checks out the repository;
2. sets up Temurin Java 17;
3. runs `mvn clean verify`;
4. fails the workflow if compilation or any JUnit test fails.

Local Maven is **not required for GitHub Actions**; GitHub's runner executes the Maven build in CI.

## Data Persistence

Patient data is stored in:
=======
Then run the `main` method:

```java
public static void main(String[] args)
```

### Run with Maven

Compile and test the project:

```bash
mvn clean test
```

Build the project:

```bash
mvn package
```

## Example Menu

```text
=== ORGANized Records ===

1. Add Patient
2. View Records
3. Search Patient
4. Update Patient
5. Delete Patient
6. Add Medical Note
0. Save and Exit
```

The user selects an option to perform the corresponding record-management operation.

## Data Persistence

Patient information is stored in:
>>>>>>> 660f9339d500f5c20d8a99a7cba4ced03aa2e14e

```text
data/patients.txt
```

<<<<<<< HEAD
Format:
=======
Records are saved using a pipe-separated format:
>>>>>>> 660f9339d500f5c20d8a99a7cba4ced03aa2e14e

```text
patientId|name|age|contact
```

<<<<<<< HEAD
Medical notes currently exist in memory while the application is running but are not persisted to the text file.

## Authors

**David Abraham**  
**Daniyal Tauseef**

ICS4U1 Computer Science CPT  
=======
Example:

```text
1234567890|Sample Patient|25|4165551234
```

When the program starts, `RecordManager.load()` reads the file and reconstructs the patient records.

When the user selects **Save and Exit**, `RecordManager.save()` writes the current patient records back to the file.

### Persistence Limitation

The current version permanently stores:

* Patient ID
* Name
* Age
* Contact information

Medical notes are stored in memory while the program is running but are **not currently written to `patients.txt`**. This means medical notes do not persist after the application is closed.

Persistent medical-note storage is a potential future improvement.

## Data Structures

### `LinkedList`

Patient records are stored using:

```java
private LinkedList<Patient> records = new LinkedList<>();
```

The linked list acts as the central collection managed by `RecordManager`.

### `ArrayList`

Each patient maintains medical notes using:

```java
private List<MedicalNote> notes = new ArrayList<>();
```

This also demonstrates a composition relationship between `Patient` and `MedicalNote`.

## Testing

The project uses **JUnit 5** to test core record-management functionality.

Tests are located in:

```text
src/test/java/com/organizedrecords/
```

Current tests cover functionality such as:

* Adding patient records
* Searching for patients by ID
* Updating patient information
* Deleting patient records
* Adding medical notes
* Saving and loading patient records

Run all tests with:

```bash
mvn test
```

Example test:

```java
@Test
void testAddNote() {
    Patient patient = new Patient(
        "3544456222",
        "Daniyal",
        18,
        "6479118713"
    );

    patient.addNote(
        new MedicalNote(
            "2024-05-12",
            "Annual checkup"
        )
    );

    assertEquals(1, patient.getNotes().size());
}
```

## Concepts Demonstrated

This project demonstrates:

* Object-oriented programming
* Classes and objects
* Encapsulation
* Composition
* Interfaces
* Java collections
* Linked lists
* Array lists
* CRUD operations
* Searching and record retrieval
* File persistence
* Maven project organization
* Unit testing with JUnit 5

## Future Improvements

Possible improvements include:

* Persist medical notes between program sessions
* Add stronger input validation
* Prevent duplicate patient IDs
* Add authentication and user accounts
* Encrypt stored records
* Replace text-file storage with a database
* Add a graphical user interface
* Improve exception handling
* Add additional automated tests

## Purpose

The goal of ORGANized Records is to apply fundamental Java and computer science concepts to a practical software problem.

The project demonstrates how information can be represented using objects, organized using data structures, retrieved through search operations, persisted using files, and managed through a command-line interface.

## Authors

**David Abraham**
**& Daniyal Tauseef**

ICS4U1 Computer Science CPT
>>>>>>> 660f9339d500f5c20d8a99a7cba4ced03aa2e14e
June 2025
