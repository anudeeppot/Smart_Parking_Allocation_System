"""
csp/backtracking.py
-------------------
CSP Backtracking for parking allocation.

Variables  : vehicles to be parked
Domains    : available compatible slots per vehicle
Constraints:
  1. EV vehicles -> EV slots only
  2. Bike vehicles -> Bike slots only
  3. Car vehicles -> Car slots only
  4. One vehicle per slot
  5. Occupied slots cannot be assigned
"""

import logging
from typing import Dict, List, Optional

logger = logging.getLogger(__name__)


def is_consistent(
    vehicle_id: str,
    vehicle_type: str,
    slot_id: str,
    assignment: Dict[str, str],
    graph
) -> tuple:
    """
    Returns (consistent: bool, reason: str).
    Checks all constraints for assigning vehicle_id -> slot_id.
    """
    slot = graph.nodes.get(slot_id)
    if slot is None:
        return False, f"Slot {slot_id} does not exist"

    # Constraint 1-3: type matching
    if slot.slot_type != vehicle_type:
        return False, (
            f"Vehicle {vehicle_id} ({vehicle_type}) cannot use "
            f"slot {slot_id} ({slot.slot_type} only)"
        )

    # Constraint 4: slot already occupied in current problem state
    if slot.is_occupied:
        return False, f"Slot {slot_id} is already physically occupied"

    # Constraint 5: slot already assigned in current CSP assignment
    if slot_id in assignment.values():
        return False, f"Slot {slot_id} already assigned to another vehicle in this batch"

    return True, "OK"


def backtracking_search(
    vehicles: List[Dict],   # [{"vehicle_id": ..., "vehicle_type": ...}]
    graph
) -> Dict:
    """
    Recursive backtracking CSP solver.
    Returns assignment dict and explanation of any failures.
    """
    assignment: Dict[str, str] = {}   # vehicle_id -> slot_id
    failures: List[str] = []
    steps: List[Dict] = []

    def backtrack(index: int) -> bool:
        if index == len(vehicles):
            return True  # all vehicles assigned

        v = vehicles[index]
        vid = v["vehicle_id"]
        vtype = v["vehicle_type"]

        # Domain: all free compatible slots
        domain = [
            s.slot_id for s in graph.nodes.values()
            if s.slot_type == vtype and not s.is_occupied
        ]

        logger.info("Backtrack: vehicle=%s type=%s domain_size=%d",
                    vid, vtype, len(domain))

        if not domain:
            failures.append(
                f"Vehicle {vid} cannot be allocated because "
                f"all {vtype} slots are occupied."
            )
            steps.append({
                "vehicle": vid, "tried": [], "assigned": None,
                "failure": f"No {vtype} slots available"
            })
            return False

        tried = []
        for slot_id in sorted(domain):   # sorted for determinism
            consistent, reason = is_consistent(
                vid, vtype, slot_id, assignment, graph
            )
            tried.append({"slot": slot_id, "result": reason})
            if consistent:
                assignment[vid] = slot_id
                steps.append({
                    "vehicle": vid,
                    "tried": tried[:],
                    "assigned": slot_id,
                    "failure": None
                })
                if backtrack(index + 1):
                    return True
                # backtrack
                del assignment[vid]

        failures.append(
            f"Vehicle {vid} ({vtype}) failed: no consistent slot found."
        )
        steps.append({
            "vehicle": vid, "tried": tried, "assigned": None,
            "failure": f"All {vtype} options violated constraints"
        })
        return False

    success = backtrack(0)

    return {
        "algorithm": "Backtracking CSP",
        "success": success,
        "assignment": assignment,
        "failures": failures,
        "steps": steps,
        "assigned_count": len(assignment),
        "total_vehicles": len(vehicles)
    }
