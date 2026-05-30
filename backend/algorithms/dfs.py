"""
algorithms/dfs.py
-----------------
Depth-First Search for finding a compatible parking slot.
DFS explores deep into one branch before backtracking.
Not guaranteed to find the nearest slot but uses less memory.
"""

import time
import logging
from typing import Dict, List

logger = logging.getLogger(__name__)


def dfs_search(
    graph,
    vehicle_type: str,
    start: str = "ENTRY"
) -> Dict:
    """Iterative DFS using an explicit stack."""
    t_start = time.perf_counter()

    visited: set = set()
    # stack: (node, path, cost)
    stack: List = [(start, [start], 0.0)]
    nodes_expanded = 0
    traversal_path: List[str] = []

    while stack:
        node, path, cost = stack.pop()
        if node in visited:
            continue
        visited.add(node)
        nodes_expanded += 1
        traversal_path.append(node)

        if node != start and node in graph.nodes:
            slot = graph.nodes[node]
            if not slot.is_occupied and slot.slot_type == vehicle_type:
                elapsed = (time.perf_counter() - t_start) * 1000
                logger.info("DFS found slot %s in %.2f ms", node, elapsed)
                return {
                    "algorithm": "DFS",
                    "selected_slot": node,
                    "traversal_path": traversal_path,
                    "path_to_slot": path,
                    "total_cost": round(cost, 2),
                    "nodes_expanded": nodes_expanded,
                    "execution_time_ms": round(elapsed, 3),
                    "heuristic_value": slot.distance_from_entry,
                    "success": True
                }

        for neighbor, weight in graph.neighbors(node):
            if neighbor not in visited:
                stack.append((neighbor, path + [neighbor], cost + weight))

    elapsed = (time.perf_counter() - t_start) * 1000
    return {
        "algorithm": "DFS",
        "selected_slot": None,
        "traversal_path": traversal_path,
        "path_to_slot": [],
        "total_cost": 0,
        "nodes_expanded": nodes_expanded,
        "execution_time_ms": round(elapsed, 3),
        "heuristic_value": None,
        "success": False,
        "message": f"No free {vehicle_type} slot found via DFS"
    }
