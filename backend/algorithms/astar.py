"""
algorithms/astar.py
-------------------
A* Search – combines g(n) (actual cost) + h(n) (heuristic).
f(n) = g(n) + h(n)
h(n) = distance_from_entry (admissible: never overestimates)
Optimal AND efficient – best of UCS and Greedy.
"""

import heapq
import time
import logging
from typing import Dict, List

logger = logging.getLogger(__name__)


def _heuristic(graph, node: str) -> float:
    """
    h(n) = slot's distance_from_entry.
    Admissible because it never overestimates the actual cost.
    """
    if node in graph.nodes:
        return graph.nodes[node].distance_from_entry
    return 0.0


def astar_search(
    graph,
    vehicle_type: str,
    start: str = "ENTRY"
) -> Dict:
    """
    A* with f(n) = g(n) + h(n).
    Why A* beats BFS: uses heuristic to guide search toward goal.
    Why A* beats Greedy: also considers actual cost so path is optimal.
    Why A* beats UCS: fewer nodes expanded due to heuristic guidance.
    """
    t_start = time.perf_counter()

    # heap: (f, g, node, path)
    h0 = _heuristic(graph, start)
    heap: List = [(h0, 0.0, start, [start])]
    visited: set = set()
    nodes_expanded = 0
    traversal_path: List[str] = []

    while heap:
        f, g, node, path = heapq.heappop(heap)
        if node in visited:
            continue
        visited.add(node)
        nodes_expanded += 1
        traversal_path.append(node)

        if node != start and node in graph.nodes:
            slot = graph.nodes[node]
            if not slot.is_occupied and slot.slot_type == vehicle_type:
                elapsed = (time.perf_counter() - t_start) * 1000
                logger.info(
                    "A* found slot %s f=%.2f g=%.2f h=%.2f in %.2f ms",
                    node, f, g, _heuristic(graph, node), elapsed
                )
                return {
                    "algorithm": "A*",
                    "selected_slot": node,
                    "traversal_path": traversal_path,
                    "path_to_slot": path,
                    "total_cost": round(g, 2),
                    "nodes_expanded": nodes_expanded,
                    "execution_time_ms": round(elapsed, 3),
                    "heuristic_value": round(_heuristic(graph, node), 2),
                    "f_value": round(f, 2),
                    "g_value": round(g, 2),
                    "success": True,
                    "why_better": (
                        "A* uses f(n)=g(n)+h(n). "
                        "h(n)=distance_from_entry guides toward nearest slot "
                        "while g(n) ensures path cost optimality. "
                        "Expands fewer nodes than BFS/UCS, finds optimal like UCS."
                    )
                }

        for neighbor, weight in graph.neighbors(node):
            if neighbor not in visited:
                new_g = g + weight
                new_h = _heuristic(graph, neighbor)
                new_f = new_g + new_h
                heapq.heappush(
                    heap,
                    (new_f, new_g, neighbor, path + [neighbor])
                )

    elapsed = (time.perf_counter() - t_start) * 1000
    return {
        "algorithm": "A*",
        "selected_slot": None,
        "traversal_path": traversal_path,
        "path_to_slot": [],
        "total_cost": 0,
        "nodes_expanded": nodes_expanded,
        "execution_time_ms": round(elapsed, 3),
        "heuristic_value": None,
        "success": False,
        "message": f"No free {vehicle_type} slot found via A*"
    }
