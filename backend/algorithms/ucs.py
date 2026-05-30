"""
algorithms/ucs.py
-----------------
Uniform Cost Search – expands the node with the lowest path cost.
Optimal for weighted graphs. Ignores heuristics.
"""

import heapq
import time
import logging
from typing import Dict, List

logger = logging.getLogger(__name__)


def ucs_search(
    graph,
    vehicle_type: str,
    start: str = "ENTRY"
) -> Dict:
    """
    Priority queue ordered by cumulative cost g(n).
    Guarantees minimum-cost path to any goal.
    """
    t_start = time.perf_counter()

    # heap: (cost, node, path)
    heap: List = [(0.0, start, [start])]
    visited: set = set()
    nodes_expanded = 0
    traversal_path: List[str] = []

    while heap:
        cost, node, path = heapq.heappop(heap)
        if node in visited:
            continue
        visited.add(node)
        nodes_expanded += 1
        traversal_path.append(node)

        if node != start and node in graph.nodes:
            slot = graph.nodes[node]
            if not slot.is_occupied and slot.slot_type == vehicle_type:
                elapsed = (time.perf_counter() - t_start) * 1000
                logger.info("UCS found slot %s cost=%.2f in %.2f ms",
                            node, cost, elapsed)
                return {
                    "algorithm": "UCS",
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
                heapq.heappush(
                    heap,
                    (cost + weight, neighbor, path + [neighbor])
                )

    elapsed = (time.perf_counter() - t_start) * 1000
    return {
        "algorithm": "UCS",
        "selected_slot": None,
        "traversal_path": traversal_path,
        "path_to_slot": [],
        "total_cost": 0,
        "nodes_expanded": nodes_expanded,
        "execution_time_ms": round(elapsed, 3),
        "heuristic_value": None,
        "success": False,
        "message": f"No free {vehicle_type} slot found via UCS"
    }
