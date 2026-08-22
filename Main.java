package records;

// Main starts the application by launching the menu
public class Main {
    public static void main(String[] args) {
        RecordManager manager = new RecordManager();
        MainMenu menu = new MainMenu(manager);
        menu.show();
    }
}
