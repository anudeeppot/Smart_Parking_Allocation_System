"""
algorithms/bfs.py
-----------------
Breadth-First Search for finding a compatible parking slot.
BFS explores nodes level by level – guarantees shortest path in
unweighted graphs but ignores edge weights.
"""

from collections import deque
from typing import Dict, List, Optional, Tuple
import time
import logging

logger = logging.getLogger(__name__)


def bfs_search(
    graph,           # ParkingGraph
    vehicle_type: str,
    start: str = "ENTRY"
) -> Dict:
    """
    BFS from ENTRY node.
    Returns first reachable free slot compatible with vehicle_type.
    """
    t_start = time.perf_counter()

    visited: set = set()
    queue: deque = deque()
    # (current_node, path_so_far, cost_so_far)
    queue.append((start, [start], 0.0))
    visited.add(start)

    nodes_expanded = 0
    traversal_path: List[str] = []

    while queue:
        node, path, cost = queue.popleft()
        nodes_expanded += 1
        traversal_path.append(node)

        # Check if this node is a valid parking slot
        if node != start and node in graph.nodes:
            slot = graph.nodes[node]
            if not slot.is_occupied and slot.slot_type == vehicle_type:
                elapsed = (time.perf_counter() - t_start) * 1000
                logger.info("BFS found slot %s in %.2f ms", node, elapsed)
                return {
                    "algorithm": "BFS",
                    "selected_slot": node,
                    "traversal_path": traversal_path,
                    "path_to_slot": path,
                    "total_cost": cost,
                    "nodes_expanded": nodes_expanded,
                    "execution_time_ms": round(elapsed, 3),
                    "heuristic_value": slot.distance_from_entry,
                    "success": True
                }

        for neighbor, weight in graph.neighbors(node):
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append((neighbor, path + [neighbor], cost + weight))

    elapsed = (time.perf_counter() - t_start) * 1000
    return {
        "algorithm": "BFS",
        "selected_slot": None,
        "traversal_path": traversal_path,
        "path_to_slot": [],
        "total_cost": 0,
        "nodes_expanded": nodes_expanded,
        "execution_time_ms": round(elapsed, 3),
        "heuristic_value": None,
        "success": False,
        "message": f"No free {vehicle_type} slot found via BFS"
    }
