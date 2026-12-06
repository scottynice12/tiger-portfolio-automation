public class OfferedCourse extends Course { //extends is magic word and it tells java it's a child that inherits everything 
   // Private fields
   private String instructorName;
   private String location;
   private String classTime;

   // Mutators
   public void setInstructorName(String name) {
      this.instructorName = name;
   }

   public void setLocation(String location) {
      this.location = location;
   }

   public void setClassTime(String time) {
      this.classTime = time;
   }

   // Accessors
   public String getInstructorName() {
      return instructorName;
   }

   public String getLocation() {
      return location;
   }

   public String getClassTime() {
      return classTime; 
   }

   // Overrides printInfo()
   @Override //this talks about parent class but wanting a specific version
   public void printInfo() {
      super.printInfo();  // prints course number + title
   }
}
