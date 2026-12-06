import java.util.*;

public class AdjacencyMatrixGraph extends DirectedGraph {
	protected ArrayList<Vertex> vertices = new ArrayList<Vertex>();
	protected ArrayList<ArrayList<Boolean>> matrixRows = new ArrayList<ArrayList<Boolean>>();

	@Override
	public Vertex addVertex(String newVertexLabel) {
		// Check duplicate
		if (getVertex(newVertexLabel) != null) {
			return null;
		}

		Vertex newVertex = new Vertex(newVertexLabel);
		vertices.add(newVertex);

		// Add new column to existing rows
		for (ArrayList<Boolean> row : matrixRows) {
			row.add(false);
		}

		// Add new row
		ArrayList<Boolean> newRow = new ArrayList<>();
		for (int i = 0; i < vertices.size(); i++) {
			newRow.add(false);
		}
		matrixRows.add(newRow);

		return newVertex;
	}

	@Override
	public boolean addDirectedEdge(Vertex fromVertex, Vertex toVertex) {
		int fromIndex = vertices.indexOf(fromVertex);
		int toIndex = vertices.indexOf(toVertex);

		if (fromIndex == -1 || toIndex == -1) return false;

		if (matrixRows.get(fromIndex).get(toIndex)) {
			return false; // already exists
		}

		matrixRows.get(fromIndex).set(toIndex, true);
		return true;
	}

	@Override
	public ArrayList<Edge> getEdgesFrom(Vertex fromVertex) {
		ArrayList<Edge> edges = new ArrayList<>();

		int fromIndex = vertices.indexOf(fromVertex);
		if (fromIndex == -1) return edges;

		for (int i = 0; i < vertices.size(); i++) {
			if (matrixRows.get(fromIndex).get(i)) {
				edges.add(new Edge(fromVertex, vertices.get(i)));
			}
		}

		return edges;
	}

	@Override
	public ArrayList<Edge> getEdgesTo(Vertex toVertex) {
		ArrayList<Edge> edges = new ArrayList<>();

		int toIndex = vertices.indexOf(toVertex);
		if (toIndex == -1) return edges;

		for (int i = 0; i < vertices.size(); i++) {
			if (matrixRows.get(i).get(toIndex)) {
				edges.add(new Edge(vertices.get(i), toVertex));
			}
		}

		return edges;
	}

	@Override
	public Vertex getVertex(String vertexLabel) {
		for (Vertex v : vertices) {
			if (v.getLabel().equals(vertexLabel)) {
				return v;
			}
		}
		return null;
	}

	@Override
	public boolean hasEdge(Vertex fromVertex, Vertex toVertex) {
		int fromIndex = vertices.indexOf(fromVertex);
		int toIndex = vertices.indexOf(toVertex);

		if (fromIndex == -1 || toIndex == -1) return false;

		return matrixRows.get(fromIndex).get(toIndex);
	}
}