/******************************************************************************
Step 1: Inspect Vertex.java, Edge.java, and DirectedGraph.java
Inspect the Vertex class declaration in the Vertex.java file. 
Access Vertex.java by 
clicking on the orange arrow next to LabProgram.java at the top of the coding window. 
The Vertex class represents a graph vertex and has a string for the vertex label.

Inspect the Edge class declaration in the Edge.java file. 
The edge class represents a directed graph edge 
and has references to a from-vertex and a to-vertex.

Inspect the DirectedGraph abstract class declaration 
in the DirectedGraph.java file. DirectedGraph is an 
abstract base class for a directed, unweighted graph.

Step 2: Inspect AdjacencyListGraph.java and AdjacencyListVertex.java
The AdjacencyListGraph class inherits from DirectedGraph and is declared in 
AdjacencyListGraph.java. 
The vertices field is an ArrayList of AdjacencyListVertex references. 
The ArrayList contains all the graph's vertices.

The AdjacencyListVertex class inherits 
from Vertex and is declared in the read only AdjacencyListVertex.java file. 
The adjacent field is an ArrayList of references to adjacent vertices.

Step 3: Inspect AdjacencyMatrixGraph.java
The AdjacencyMatrixGraph class inherits from DirectedGraph and 
is declared in AdjacencyMatrixGraph.java. The vertices field is an ArrayList of Vertex references. 
The ArrayList contains all the graph's vertices. The matrixRows field is an ArrayList of matrix rows.
Each row itself is an ArrayList of boolean values. 
If matrixRows[X][Y] is true, then an edge exists from vertices[X] to vertices[Y].

Indices in vertices correspond to indices in matrixRows. So if vertex "C" 
exists at index 2 in vertices, then row 2 and 
column 2 in the matrix correspond to vertex "C".

Step 4: Implement the AdjacencyListGraph class
Implement the required methods in AdjacencyListGraph.
Each method has a comment indicating the required functionality.
The vertices ArrayList must be used to store the graph's vertices and must not be removed. 
New methods can be added, if needed, but existing method signatures must not change.

Step 5: Implement the AdjacencyMatrixGraph class
Implement the required methods in AdjacencyMatrixGraph.
Each method has a comment indicating the required functionality.
The vertices and matrixRows ArrayLists must be used to store the graph's vertices and adjacency matrix, 
respectively. Both must not be removed. New methods can be added,
if needed, 
but existing method signatures must not change.

Step 6: Test in develop mode, then submit
File LabProgram.java contains test cases for each graph operation. 
The test operations are first run on an AdjacencyListGraph. 
Then the same test operations are run on an AdjacencyMatrixGraph. 
Running code in develop mode displays the test results.

After each method is implemented and all tests pass in develop mode, submit the code. 
The unit tests run on submitted code are similar, 
but use different graphs and perform direct verification of the graphs internal data fields.



*******************************************************************************/
import java.util.*;
import java.io.*;

public class LabProgram {
	public static void main(String[] args) {
		PrintWriter testFeedback = new PrintWriter(System.out);

		// Test AdjacencyListGraph first
		AdjacencyListGraph graph1 = new AdjacencyListGraph();
		System.out.print("AdjacencyListGraph:   ");
		System.out.print("\n");
		boolean adjPass = testGraph(testFeedback, graph1);
		testFeedback.flush();

		// Test AdjacencyMatrixGraph second
		AdjacencyMatrixGraph graph2 = new AdjacencyMatrixGraph();
		System.out.print("\n");
		System.out.print("AdjacencyMatrixGraph: ");
		System.out.print("\n");
		boolean matPass = testGraph(testFeedback, graph2);
		testFeedback.flush();

		// Print test results
		System.out.print("\n");
		System.out.print("Summary:");
		System.out.print("\n");
		System.out.print("  AdjacencyListGraph:   ");
		System.out.print((adjPass ? "PASS" : "FAIL"));
		System.out.print("\n");
		System.out.print("  AdjacencyMatrixGraph: ");
		System.out.print((matPass ? "PASS" : "FAIL"));
		System.out.print("\n");

		testFeedback.close();
	}

	public static boolean testGraph(PrintWriter testFeedback, DirectedGraph graph) {
		ArrayList<DirectedGraphTestCommand> commands = new ArrayList<DirectedGraphTestCommand>() {
			{
				add(new AddVertexCommand("A", true));
				add(new AddVertexCommand("B", true));

				// Verify that vertices A and B exist, but not C, D, or E
				add(new GetVertexCommand("C", false));
				add(new GetVertexCommand("A", true));
				add(new GetVertexCommand("B", true));
				add(new GetVertexCommand("E", false));
				add(new GetVertexCommand("D", false));

				// Add remaining vertices
				add(new AddVertexCommand("C", true));
				add(new AddVertexCommand("D", true));
				add(new AddVertexCommand("E", true));

				// Add edges
				add(new AddEdgeCommand("B", "C", true));
				add(new AddEdgeCommand("C", "A", true));
				add(new AddEdgeCommand("C", "D", true));
				add(new AddEdgeCommand("C", "E", true));
				add(new AddEdgeCommand("D", "C", true));
				add(new AddEdgeCommand("E", "A", true));
				add(new AddEdgeCommand("E", "D", true));

				// Attempts to add a duplicate edge should fail
				add(new AddEdgeCommand("C", "E", false));
				add(new AddEdgeCommand("D", "C", false));

				add(new VerifyEdgesFromCommand("A", (new ArrayList<String>(Arrays.asList()))));
				add(new VerifyEdgesFromCommand("B", (new ArrayList<String>(Arrays.asList("C")))));
				add(new VerifyEdgesFromCommand("C", (new ArrayList<String>(Arrays.asList("A", "D", "E")))));
				add(new VerifyEdgesFromCommand("D", (new ArrayList<String>(Arrays.asList("C")))));
				add(new VerifyEdgesFromCommand("E", (new ArrayList<String>(Arrays.asList("A", "D")))));

				add(new VerifyEdgesToCommand("A", (new ArrayList<String>(Arrays.asList("C", "E")))));
				add(new VerifyEdgesToCommand("B", (new ArrayList<String>(Arrays.asList()))));
				add(new VerifyEdgesToCommand("C", (new ArrayList<String>(Arrays.asList("B", "D")))));
				add(new VerifyEdgesToCommand("D", (new ArrayList<String>(Arrays.asList("C", "E")))));
				add(new VerifyEdgesToCommand("E", (new ArrayList<String>(Arrays.asList("C")))));

				// Verify some edges
				add(new HasEdgeCommand("A", "C", false));
				add(new HasEdgeCommand("A", "E", false));
				add(new HasEdgeCommand("B", "C", true));
				add(new HasEdgeCommand("C", "A", true));
				add(new HasEdgeCommand("C", "B", false));
				add(new HasEdgeCommand("C", "D", true));
				add(new HasEdgeCommand("C", "E", true));
				add(new HasEdgeCommand("D", "C", true));
				add(new HasEdgeCommand("E", "A", true));
				add(new HasEdgeCommand("E", "C", false));
				add(new HasEdgeCommand("E", "D", true));
			}
		};

		// Execute each test command, stopping if any command fails
		for (DirectedGraphTestCommand command : commands) {
			boolean pass = command.execute(testFeedback, graph);
			command = null;
			if (!pass) {
				return false;
			}
		}

		return true;
	}
}

