//type your code here
public class Student implements Comparable<Student> {
    private String firstName;
    private String lastName;
    private double GPA;

    // Constructor
    public Student(String first, String last, double gradeAverage) {
        firstName = first;
        lastName = last;
        GPA = gradeAverage;
    }

    // Compare students: by GPA descending, then lastName ascending, then firstName ascending
    @Override
    public int compareTo(Student otherStudent) {
        if (GPA != otherStudent.GPA) {
            return Double.compare(otherStudent.GPA, GPA); // descending order
        }
        int lastNameCompare = lastName.compareTo(otherStudent.lastName);
        if (lastNameCompare != 0) {
            return lastNameCompare;
        }
        return firstName.compareTo(otherStudent.firstName);
    }

    // String representation: "GPA lastName, firstName" with GPA formatted to 2 decimal places
    @Override
    public String toString() {
        return String.format("%.2f %s, %s", GPA, lastName, firstName);
    }
}
