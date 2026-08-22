package com.organizedrecords;

public class MedicalNote {
    private String date;
    private String note;

    public MedicalNote(String date, String note) {
        this.date = date;
        this.note = note;
    }

    public String getDate() {
        return date;
    }

    public String getNote() {
        return note;
    }

    @Override
    public String toString() {
        return date + " - " + note;
    }
}