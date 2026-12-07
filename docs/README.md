# Download and run ORGANized Records

## Get the source

[Download the source ZIP](https://github.com/RipLiquid/ORGANized-Records/archive/refs/heads/main.zip) and extract it, or clone the repository with Git.

```sh
git clone https://github.com/RipLiquid/ORGANized-Records.git
cd ORGANized-Records
```

Run the commands below from the repository root.

## Run the Java terminal application

Install JDK 17 or newer and Maven, then compile and launch the application.

```sh
mvn compile
java -cp target/classes com.organizedrecords.Main
```

Choose **Save and Exit** to save patient details to `data/patients.txt`. Medical notes last for the current terminal session.

## Run the website locally

With Python 3 installed, serve the static website from the repository root.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory website/dist
```

Open the [local demo](http://127.0.0.1:8000/). The [live browser demo](https://ripliquid.github.io/ORGANized-Records/) is also available.

## Build and test

Run the Java tests and package the application with Maven.

```sh
mvn clean verify
```

Run the website checks with Node.js.

```sh
node --test website/checks/site.test.mjs
```
