/******************************************************************************
Student management System:  Use classes and structs to store student records 
(Name, ID, Grades) and perform searches or calculations.
"Design a modular Student Information System 
that allows an administrator to register new students with a unique numeric ID, full name, and current GPA. 
The system must store these records in a dynamic collection, 
provide a way to generate a full roster report, 
and include a search utility 
to retrieve a specific student's profile by their ID while preventing duplicate entries."
Input:
text
1. Add Student
2. View All
3. Search by ID
4. Exit
Enter Choice: 1
Enter ID, Name, and GPA: 101 Alex Smith 3.8 //click enter after you write each choice
Output:
Student added successfully!

*******************************************************************************/
#include <iostream> //allows input (cin) and output (cout)
#include <vector> // allows using vectors (resizable arrays) to store students
#include <string> // allows using the 'string' data type for names

using namespace std; // Prevents having to type std:: before every command
// Class to represent a student entity
class Student { //defines student data type called class
public: //make varaibles belew accessible outside the class
    int id;
    string name;
    float gpa;
    //Constructor to initialize student details
    Student(int i, string n, float g) : id(i), name(n), gpa(g) {}
    //a function to print a single student's name to the screen
    void display() {
        cout << "ID: " << id << " | Name: " << name << " | GPA: " << gpa << endl;
    }
};
//manager class to handle logic (CRUD) The Brain
class StudentManager {
    private:
        vector<Student> students; //Stores all student objects
        public:
        void addStudent(int id, string name, float gpa) {
            //simple check for duplicates can't have two IDS
            for (const auto& s : students) {
                if (s.id == id) {
                    cout << "Error: Student with ID " << id << " already exists!\n";
                    return;
                }
            }
            // If ID is unique, create the student and add them to the vector
            students.push_back(Student(id, name, gpa));
            cout << "Student added successfully!\n";
        }
        void viewAll() {
        if (students.empty()) {
            cout << "No student records found.\n";
            return;
        }
        cout << "\n--- All Student Records ---\n";
        for (auto &s : students) {
            s.display();
        }
    }

    void findStudent(int id) {
        for (auto &s : students) {
            if (s.id == id) { //if id matches search 
                cout << "Record found: ";
                s.display();
                return; //stop searching must found
            }
        }
        cout << "Student with ID " << id << " not found.\n";
    }
};

int main() {
    StudentManager sms;
    int choice, id;
    string name;
    float gpa;

    while (true) {
        cout << "\n1. Add Student\n2. View All\n3. Search by ID\n4. Exit\nEnter Choice: ";
        cin >> choice;

        if (choice == 1) {
            cout << "Enter ID, Name, and GPA: ";
            cin >> id;
            cin.ignore(); // Clears buffer for getline
            getline(cin, name);
            cin >> gpa;
            sms.addStudent(id, name, gpa);
        } else if (choice == 2) {
            sms.viewAll();
        } else if (choice == 3) {
            cout << "Enter ID to search: ";
            cin >> id;
            sms.findStudent(id);
        } else if (choice == 4) {
            break;
        } else {
            cout << "Invalid choice!\n";
        }
    }
    return 0;
}

//Why this is Resume Ready
//Encapsulation: Using classes (Student, StudentManager) shows you understand how to hide data and organize code.
//Modern C++: Using std::vector instead of raw arrays is safer and preferred in modern professional environments.
//Input Handling: Features like cin.ignore() show attention to detail in handling user input correctly.
//Would you like to add File Handling next so your data stays saved even after you close OnlineGDB?
