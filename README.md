# ORGANized Records

ORGANized Records is a Java command-line patient record simulation built for the ICS4U1 Computer Science CPT. It uses Java collections and a local text file to manage records between sessions.

## Interactive website

The browser walkthrough follows the early Java menu. Use it to trace a linear search, see changes to `patients.txt`, and follow a deletion through the undo stack. An interactive process tree shows which part of the program runs, and the ICS4U map connects the demo to Ontario's course expectations.

From the repository root, serve the static site with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory website/dist
```

Open [the local demo](http://127.0.0.1:8000). IDs, ages, contact details, and notes are made up for the simulation. Changes are saved in the current browser tab.

Run the website's checks with Node.js.

```sh
node --test website/checks/site.test.mjs
```

## Features

- Create, view, search, update, and delete patient records from the command line.
- Add medical notes to patient records during a session.
- Load patient details at startup and write them to disk on Save and Exit.

## Technologies

- **Java 17+**
- **Maven**
- **JUnit 5**
- **GitHub Actions**
- **Object-Oriented Programming**
- **Java Collections Framework**
- **LinkedList**
- **ArrayList**
- **Java File I/O**

## Object-Oriented Design

`Patient` and `MedicalNote` represent the records. `RecordManager` implements storage and search, and `MainMenu` handles terminal input. See the [design note](docs/design.md) for class responsibilities and Java examples.

## Project Structure

| Path | Contents |
|---|---|
| [src/main/java/com/organizedrecords/](src/main/java/com/organizedrecords/) | Java application |
| [src/test/java/com/organizedrecords/](src/test/java/com/organizedrecords/) | JUnit tests |
| [data/patients.txt](data/patients.txt) | Local patient file |
| [pom.xml](pom.xml) | Maven build |
| [.github/workflows/ci.yml](.github/workflows/ci.yml) | CI workflow |

## Running the Program

Use JDK 17 or newer and Maven. From the repository root, compile and run the terminal app.

```bash
mvn compile
java -cp target/classes com.organizedrecords.Main
```

In VS Code or IntelliJ, open [Main.java](src/main/java/com/organizedrecords/Main.java) and run its main method with the repository root as the working directory.

## Example Menu

```text
=== ORGANized Records ===

1. Add Patient
2. View Records
3. Search Patient
...
0. Save and Exit
```

## Data Persistence

The program reads [data/patients.txt](data/patients.txt) at startup and writes it on **Save and Exit**. Each line uses `patientId|name|age|contact`. Medical notes remain in memory for the current session and are discarded when the app closes.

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

This demonstrates a composition relationship between `Patient` and `MedicalNote`.

## Build, Tests, and CI

Run `mvn clean verify` to package the application and run its JUnit 5 suite. Tests in [src/test/java/com/organizedrecords/](src/test/java/com/organizedrecords/) cover patient records, lookup, updates, deletion, and adding notes.

The [Java 17 workflow](.github/workflows/ci.yml) runs on pushes and pull requests targeting `main`.

## Concepts Demonstrated

This project demonstrates:

- Object-oriented programming
- Classes and objects
- Encapsulation
- Composition
- Interfaces
- Java collections
- Linked lists
- Array lists
- CRUD operations
- Searching and record retrieval
- File persistence
- Maven project organization
- Unit testing with JUnit 5
- Continuous integration with GitHub Actions

## Future Improvements

Possible improvements include:

- Persist medical notes between program sessions
- Add stronger input validation
- Prevent duplicate patient IDs
- Add authentication and user accounts
- Encrypt stored records
- Replace text-file storage with a database
- Add a graphical user interface
- Improve exception handling
- Add additional automated tests

## Purpose

The goal of ORGANized Records is to apply fundamental Java and computer science concepts to a practical software problem.

The project demonstrates how information can be represented using objects, organized using data structures, retrieved through search operations, persisted using files, tested automatically, and managed through a command-line interface.

## Authors

**David Abraham**  
**Daniyal Tauseef**

ICS4U1 Computer Science CPT  
June 2025
