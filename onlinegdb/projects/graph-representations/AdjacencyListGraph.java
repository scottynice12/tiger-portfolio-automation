import java.util.*;

public class AdjacencyListGraph extends DirectedGraph {
	protected ArrayList<AdjacencyListVertex> vertices = new ArrayList<AdjacencyListVertex>();

	@Override
	public Vertex addVertex(String newVertexLabel) {
		// Check for duplicate
		if (getVertex(newVertexLabel) != null) {
			return null;
		}

		AdjacencyListVertex newVertex = new AdjacencyListVertex(newVertexLabel);
		vertices.add(newVertex);
		return newVertex;
	}

	@Override
	public boolean addDirectedEdge(Vertex fromVertex, Vertex toVertex) {
		if (fromVertex == null || toVertex == null) {
			return false;
		}

		AdjacencyListVertex from = (AdjacencyListVertex) fromVertex;

		// Check if edge already exists
		for (Vertex v : from.adjacent) {
			if (v == toVertex) {
				return false;
			}
		}

		from.adjacent.add(toVertex);
		return true;
	}

	@Override
	public ArrayList<Edge> getEdgesFrom(Vertex fromVertex) {
		ArrayList<Edge> edges = new ArrayList<>();

		if (fromVertex == null) return edges;

		AdjacencyListVertex from = (AdjacencyListVertex) fromVertex;

		for (Vertex v : from.adjacent) {
			edges.add(new Edge(fromVertex, v));
		}

		return edges;
	}

	@Override
	public ArrayList<Edge> getEdgesTo(Vertex toVertex) {
		ArrayList<Edge> edges = new ArrayList<>();

		if (toVertex == null) return edges;

		for (AdjacencyListVertex v : vertices) {
			for (Vertex adj : v.adjacent) {
				if (adj == toVertex) {
					edges.add(new Edge(v, toVertex));
				}
			}
		}

		return edges;
	}

	@Override
	public Vertex getVertex(String vertexLabel) {
		for (AdjacencyListVertex v : vertices) {
			if (v.getLabel().equals(vertexLabel)) {
				return v;
			}
		}
		return null;
	}

	@Override
	public boolean hasEdge(Vertex fromVertex, Vertex toVertex) {
		if (fromVertex == null || toVertex == null) return false;

		AdjacencyListVertex from = (AdjacencyListVertex) fromVertex;

		for (Vertex v : from.adjacent) {
			if (v == toVertex) {
				return true;
			}
		}

		return false;
	}
}