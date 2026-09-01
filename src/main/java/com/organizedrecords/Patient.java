package com.organizedrecords;

import java.util.ArrayList;
import java.util.List;

public class Patient {
    private String id;
    private String name;
    private int age;
    private String contact;

    private List<MedicalNote> notes;

    public Patient(String id, String name, int age, String contact) {
        this.id = id;
        this.name = name;
        this.age = age;
        this.contact = contact;

        notes = new ArrayList<>();
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public int getAge() {
        return age;
    }

    public String getContact() {
        return contact;
    }

    public List<MedicalNote> getNotes() {
        return notes;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setAge(int age) {
        this.age = age;
    }

    public void setContact(String contact) {
        this.contact = contact;
    }

    public void addNote(MedicalNote note) {
        notes.add(note);
    }

    @Override
    public String toString() {
        return "ID: " + id
                + " | Name: " + name
                + " | Age: " + age
                + " | Contact: " + contact;
    }
}