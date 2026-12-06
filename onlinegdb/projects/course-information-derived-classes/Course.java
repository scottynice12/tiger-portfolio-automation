public class Course {
   // Private fields
   private String courseNumber; //private variables that store the data 
   private String courseTitle; //mutator that takes input and assings it to private field using this.

   // Mutators
   public void setCourseNumber(String number) { //getter it allows other classes to see priivate data
      this.courseNumber = number;
   }

   public void setCourseTitle(String title) {
      this.courseTitle = title;
   }

   // Accessors
   public String getCourseNumber() {
      return courseNumber;
   }

   public String getCourseTitle() {
      return courseTitle;
   }

   // PrintInfo()
   public void printInfo() {
      System.out.println("Course Information:");
      System.out.println("   Course Number: " + courseNumber);
      System.out.println("   Course Title: " + courseTitle);
   }
}
