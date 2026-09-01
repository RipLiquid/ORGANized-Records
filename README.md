# ORGANized Records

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

## Project Structure

```text
ORGANized-Records/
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
├── .gitignore
├── pom.xml
└── README.md
```

## Running the Program

Open and run:

```text
src/main/java/com/organizedrecords/Main.java
```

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

```text
data/patients.txt
```

Format:

```text
patientId|name|age|contact
```

Medical notes currently exist in memory while the application is running but are not persisted to the text file.

## Authors

**David Abraham**  
**Daniyal Tauseef**

ICS4U1 Computer Science CPT  
June 2025
