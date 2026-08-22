package records;

// Savable defines methods to save and load object state
public interface Savable {
    // Save the object's state to storage
    void save();
    // Load the object's state from storage
    void load();
}
