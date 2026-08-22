# ORGANized Records

A Java-based patient record management system designed to demonstrate object-oriented programming, data structures, file handling, and unit testing through a practical medical-record scenario.

ORGANized Records was developed as a Computer Science CPT project for ICS4U1. The program simulates a simple record-management system that could be used by a small medical practice to organize and retrieve patient information.

## Features

* Create new patient records
* View stored patient records
* Search for patients by ID
* Edit existing patient information
* Delete patient records
* Add medical notes to patients
* Store patient information between program sessions
* Text-based menu for interacting with the system

## Technologies

* **Java**
* **Object-Oriented Programming**
* **Java Collections Framework**
* **LinkedList**
* **ArrayList**
* **File I/O**
* **JUnit 5**

## Object-Oriented Design

The project separates responsibilities across several Java classes.

### Patient

Represents an individual patient and stores information such as:

* Patient ID
* Name
* Age
* Contact information
* Medical notes

Each `Patient` contains a collection of `MedicalNote` objects, demonstrating **composition**.

### MedicalNote

Represents information associated with a patient's medical history, such as:

* Date
* Doctor's notes
* Diagnoses
* Treatments

### RecordManager

Handles the management of patient records, including:

* Adding patients
* Searching for patients by ID
* Updating patient information
* Deleting records
* Saving records
* Loading records

Patient records are stored using a:

```java
LinkedList<Patient>
```

A linked list was selected to support straightforward insertion and removal of patient records.

### MainMenu

Provides the text-based interface used to interact with the record system.

### Main

Contains the program's entry point and initializes the system components.

### Savable

Defines the operations required for saving and loading record information:

```java
public interface Savable {
    void save();
    void load();
}
```

`RecordManager` implements this interface to handle record persistence.

## Project Structure

```text
src/
└── main/
    └── java/
        └── com/
            └── organizedrecords/
                ├── Main.java
                ├── MainMenu.java
                ├── Patient.java
                ├── MedicalNote.java
                ├── RecordManager.java
                └── Savable.java
```

## Running the Program

The application starts from:

```text
Main.java
```

Run the `main` method:

```java
public static void main(String[] args)
```

The program will load the record-management system and display the text-based menu.

## Example Menu

```text
=== ORGANized Records ===

1. Add Patient
2. View Records
3. Search by ID
4. Update Patient
5. Delete Patient
6. Add Medical Note
0. Save and Exit
```

Users select an option to perform the corresponding record-management operation.

## Data Structures

### LinkedList

Patient records are maintained using:

```java
private LinkedList<Patient> records = new LinkedList<>();
```

This collection provides the central structure used by `RecordManager` to maintain patient objects.

### ArrayList

Each patient maintains medical notes using a list of `MedicalNote` objects:

```java
private List<MedicalNote> notes = new ArrayList<>();
```

This creates a composition relationship between `Patient` and `MedicalNote`.

## Testing

The project uses **JUnit 5** to test important record-management functionality.

Testing focuses on operations such as:

* Creating patient records
* Searching for a patient by ID
* Adding medical notes
* Editing patient information
* Deleting patient records
* Saving and retrieving records correctly

Example:

```java
@Test
void testAddNote() {
    Patient p = new Patient(
        "3544456222",
        "Daniyal",
        18,
        "6479118713"
    );

    p.addNote(
        new MedicalNote(
            "2024-05-12",
            "Annual checkup"
        )
    );

    assertEquals(1, p.getNotes().size());
}
```

## Concepts Demonstrated

This project demonstrates several core computer science and Java concepts:

* Object-oriented programming
* Classes and objects
* Encapsulation
* Composition
* Interfaces
* Java collections
* Linked lists
* Array lists
* Searching and record retrieval
* CRUD operations
* File persistence
* Unit testing

## Purpose

The goal of ORGANized Records is to apply fundamental Java and computer science concepts to a practical problem.

The project models how information can be separated into objects, organized using data structures, retrieved through search operations, and managed through a simple user interface.

It is an educational simulation and is **not intended to store real patient information or be used as a production medical-record system**.

## Authors

**David Abraham**
**Daniyal Tauseef**

ICS4U1 Computer Science CPT
June 2025
