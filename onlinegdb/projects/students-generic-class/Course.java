//Type your code 
public class Course implements Comparable<Course> {
    private String department;
    private Integer number;

    // Constructor
    public Course(String dept, int num) {
        department = dept;
        number = num;
    }

    // Compare courses: first by department (alphabetically), then by number (numerically)
    @Override
    public int compareTo(Course otherCourse) {
        int deptCompare = department.compareTo(otherCourse.department);
        if (deptCompare != 0) {
            return deptCompare; // departments differ
        }
        return number.compareTo(otherCourse.number); // same department, compare numbers
    }

    // String representation: "department number"
    @Override
    public String toString() {
        return department + " " + number;
    }
}
