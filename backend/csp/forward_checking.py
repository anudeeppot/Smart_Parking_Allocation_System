"""
csp/forward_checking.py
-----------------------
Backtracking + Forward Checking.
After each assignment, reduce domains of remaining unassigned vehicles.
If any domain becomes empty, backtrack immediately (early failure detection).
"""

import logging
from typing import Dict, List
from csp.backtracking import is_consistent

logger = logging.getLogger(__name__)


def _compute_domains(vehicles: List[Dict], assignment: Dict, graph) -> Dict[str, List[str]]:
    """Compute remaining legal domains for all unassigned vehicles."""
    domains: Dict[str, List[str]] = {}
    for v in vehicles:
        vid = v["vehicle_id"]
        if vid in assignment:
            continue
        vtype = v["vehicle_type"]
        domains[vid] = [
            s.slot_id for s in graph.nodes.values()
            if s.slot_type == vtype
            and not s.is_occupied
            and s.slot_id not in assignment.values()
        ]
    return domains


def forward_checking_search(
    vehicles: List[Dict],
    graph
) -> Dict:
    """
    Backtracking + Forward Checking.
    FC propagates constraints forward to detect dead ends early.
    """
    assignment: Dict[str, str] = {}
    failures: List[str] = []
    steps: List[Dict] = []
    fc_pruning_events: List[str] = []

    def backtrack(remaining: List[Dict]) -> bool:
        if not remaining:
            return True

        v = remaining[0]
        vid = v["vehicle_id"]
        vtype = v["vehicle_type"]
        rest = remaining[1:]

        domain = [
            s.slot_id for s in graph.nodes.values()
            if s.slot_type == vtype
            and not s.is_occupied
            and s.slot_id not in assignment.values()
        ]

        if not domain:
            failures.append(
                f"Vehicle {vid} cannot be allocated because "
                f"all {vtype} slots are occupied."
            )
            steps.append({
                "vehicle": vid, "tried": [], "assigned": None,
                "failure": f"Domain empty for {vtype}"
            })
            return False

        tried = []
        for slot_id in sorted(domain):
            consistent, reason = is_consistent(
                vid, vtype, slot_id, assignment, graph
            )
            tried.append({"slot": slot_id, "result": reason})
            if not consistent:
                continue

            assignment[vid] = slot_id

            # ---- Forward Checking ----
            future_domains = _compute_domains(rest, assignment, graph)
            domain_wipeout = False
            for fv in rest:
                fvid = fv["vehicle_id"]
                if fvid in future_domains and len(future_domains[fvid]) == 0:
                    msg = (f"FC pruned: assigning {vid}->{slot_id} would "
                           f"wipe out domain of {fvid} ({fv['vehicle_type']})")
                    logger.info(msg)
                    fc_pruning_events.append(msg)
                    domain_wipeout = True
                    break

            if domain_wipeout:
                del assignment[vid]
                continue
            # --------------------------

            steps.append({
                "vehicle": vid, "tried": tried[:],
                "assigned": slot_id, "failure": None,
                "fc_domains_after": {
                    k: len(v) for k, v in future_domains.items()
                }
            })

            if backtrack(rest):
                return True
            del assignment[vid]

        failures.append(
            f"Vehicle {vid} ({vtype}) FC failed: no valid slot survives forward check."
        )
        steps.append({
            "vehicle": vid, "tried": tried,
            "assigned": None, "failure": "FC eliminated all options"
        })
        return False

    success = backtrack(list(vehicles))

    return {
        "algorithm": "Forward Checking CSP",
        "success": success,
        "assignment": assignment,
        "failures": failures,
        "steps": steps,
        "fc_pruning_events": fc_pruning_events,
        "assigned_count": len(assignment),
        "total_vehicles": len(vehicles)
    }
