"""
algorithms/greedy.py
--------------------
Greedy Best-First Search – expands the node with smallest h(n).
Heuristic: h(n) = distance_from_entry of the slot.
Fast but NOT guaranteed to find optimal path.
"""

import heapq
import time
import logging
from typing import Dict, List

logger = logging.getLogger(__name__)


def _heuristic(graph, node: str) -> float:
    """h(n) = distance_from_entry (stored on each slot node)."""
    if node in graph.nodes:
        return graph.nodes[node].distance_from_entry
    return 0.0  # ENTRY or unknown node


def greedy_search(
    graph,
    vehicle_type: str,
    start: str = "ENTRY"
) -> Dict:
    """
    Min-heap ordered by h(n) only.
    Quickly reaches the slot closest to entry but may miss optimal paths.
    """
    t_start = time.perf_counter()

    heap: List = [(_heuristic(graph, start), start, [start], 0.0)]
    visited: set = set()
    nodes_expanded = 0
    traversal_path: List[str] = []

    while heap:
        h, node, path, cost = heapq.heappop(heap)
        if node in visited:
            continue
        visited.add(node)
        nodes_expanded += 1
        traversal_path.append(node)

        if node != start and node in graph.nodes:
            slot = graph.nodes[node]
            if not slot.is_occupied and slot.slot_type == vehicle_type:
                elapsed = (time.perf_counter() - t_start) * 1000
                logger.info("Greedy found slot %s h=%.2f in %.2f ms",
                            node, h, elapsed)
                return {
                    "algorithm": "Greedy Best-First",
                    "selected_slot": node,
                    "traversal_path": traversal_path,
                    "path_to_slot": path,
                    "total_cost": round(cost, 2),
                    "nodes_expanded": nodes_expanded,
                    "execution_time_ms": round(elapsed, 3),
                    "heuristic_value": h,
                    "success": True
                }

        for neighbor, weight in graph.neighbors(node):
            if neighbor not in visited:
                heapq.heappush(
                    heap,
                    (_heuristic(graph, neighbor),
                     neighbor, path + [neighbor], cost + weight)
                )

    elapsed = (time.perf_counter() - t_start) * 1000
    return {
        "algorithm": "Greedy Best-First",
        "selected_slot": None,
        "traversal_path": traversal_path,
        "path_to_slot": [],
        "total_cost": 0,
        "nodes_expanded": nodes_expanded,
        "execution_time_ms": round(elapsed, 3),
        "heuristic_value": None,
        "success": False,
        "message": f"No free {vehicle_type} slot found via Greedy"
    }
