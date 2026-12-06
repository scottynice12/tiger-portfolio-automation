public class Artist {
   private String artistName;
   private int birthYear;
   private int deathYear;

   // Default constructor
   public Artist() {
      artistName = "unknown";
      birthYear = -1;
      deathYear = -1;
   }

   // Constructor with parameters
   public Artist(String artistName, int birthYear, int deathYear) {
      this.artistName = artistName;
      this.birthYear = birthYear;
      this.deathYear = deathYear;
   }

   // Get methods
   public String getName() {
      return artistName;
   }

   public int getBirthYear() {
      return birthYear;
   }

   public int getDeathYear() {
      return deathYear;
   }

   // Print artist information
   public void printInfo() {
      System.out.print("Artist: " + artistName + " ");

      if (birthYear >= 0 && deathYear >= 0) {
         System.out.print("(" + birthYear + " to " + deathYear + ")");
      }
      else if (birthYear >= 0 && deathYear < 0) {
         System.out.print("(" + birthYear + " to present)");
      }
      else {
         System.out.print("(unknown)");
      }

      System.out.println();
   }
}
