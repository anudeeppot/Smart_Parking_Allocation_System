"""
csp/mrv.py
----------
Backtracking + MRV (Minimum Remaining Values) heuristic.
MRV selects the variable (vehicle) with the FEWEST legal values (slots)
in its domain first.  This prunes failures earlier.
"""

import logging
from typing import Dict, List
from csp.backtracking import is_consistent

logger = logging.getLogger(__name__)


def _remaining_values(vehicle: Dict, assignment: Dict, graph) -> int:
    """Count how many free compatible slots exist for this vehicle."""
    vtype = vehicle["vehicle_type"]
    return sum(
        1 for s in graph.nodes.values()
        if s.slot_type == vtype
        and not s.is_occupied
        and s.slot_id not in assignment.values()
    )


def mrv_search(
    vehicles: List[Dict],
    graph
) -> Dict:
    """
    Backtracking with MRV variable ordering.
    At each step, pick the unassigned vehicle with fewest domain choices.
    """
    assignment: Dict[str, str] = {}
    failures: List[str] = []
    steps: List[Dict] = []

    def select_unassigned(remaining_vehicles):
        """MRV: pick vehicle with minimum remaining values."""
        return min(
            remaining_vehicles,
            key=lambda v: _remaining_values(v, assignment, graph)
        )

    def backtrack(remaining: List[Dict]) -> bool:
        if not remaining:
            return True

        # MRV selection
        v = select_unassigned(remaining)
        vid = v["vehicle_id"]
        vtype = v["vehicle_type"]
        next_remaining = [x for x in remaining if x["vehicle_id"] != vid]

        domain = sorted([
            s.slot_id for s in graph.nodes.values()
            if s.slot_type == vtype
            and not s.is_occupied
            and s.slot_id not in assignment.values()
        ])

        mrv_val = len(domain)
        logger.info("MRV selected vehicle=%s (remaining_values=%d)",
                    vid, mrv_val)

        if not domain:
            failures.append(
                f"Vehicle {vid} cannot be allocated because "
                f"all {vtype} slots are occupied."
            )
            steps.append({
                "vehicle": vid, "mrv_value": 0,
                "tried": [], "assigned": None,
                "failure": f"No {vtype} slots available"
            })
            return False

        tried = []
        for slot_id in domain:
            consistent, reason = is_consistent(
                vid, vtype, slot_id, assignment, graph
            )
            tried.append({"slot": slot_id, "result": reason})
            if consistent:
                assignment[vid] = slot_id
                steps.append({
                    "vehicle": vid, "mrv_value": mrv_val,
                    "tried": tried[:], "assigned": slot_id,
                    "failure": None
                })
                if backtrack(next_remaining):
                    return True
                del assignment[vid]

        failures.append(
            f"Vehicle {vid} ({vtype}) MRV failed: no consistent slot."
        )
        steps.append({
            "vehicle": vid, "mrv_value": mrv_val,
            "tried": tried, "assigned": None,
            "failure": "All options violated constraints"
        })
        return False

    success = backtrack(list(vehicles))

    return {
        "algorithm": "MRV Heuristic CSP",
        "success": success,
        "assignment": assignment,
        "failures": failures,
        "steps": steps,
        "assigned_count": len(assignment),
        "total_vehicles": len(vehicles)
    }
