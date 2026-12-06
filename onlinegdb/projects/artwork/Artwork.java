public class Artwork {
   private String title;
   private int yearCreated;
   private Artist artist;

   // Default constructor
   public Artwork() {
      title = "unknown";
      yearCreated = -1;
      artist = new Artist();
   }

   // Constructor with parameters
   public Artwork(String title, int yearCreated, Artist artist) {
      this.title = title;
      this.yearCreated = yearCreated;
      this.artist = artist;
   }

   // Get methods
   public String getTitle() {
      return title;
   }

   public int getYearCreated() {
      return yearCreated;
   }

   // Print artwork information
   public void printInfo() {
      artist.printInfo();
      System.out.println("Title: " + title + ", " + yearCreated);
   }
}
