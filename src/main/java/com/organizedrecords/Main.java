package com.organizedrecords;

public class Main {
    public static void main(String[] args) {
        RecordManager recordManager = new RecordManager();

        recordManager.load();

        MainMenu menu = new MainMenu(recordManager);
        menu.display();
    }
}