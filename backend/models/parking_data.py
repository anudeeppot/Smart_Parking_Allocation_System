"""
models/parking_data.py
----------------------
Core data models and in-memory store for the Smart Parking System.
Uses Python dataclasses, type hints, and plain dicts/lists (no DB).
"""

from dataclasses import dataclass, field
from typing import List, Dict, Optional
import logging
import time

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# PEAS Model (CO1)
# ---------------------------------------------------------------------------
PEAS_MODEL = {
    "performance_measure": [
        "Minimize distance from entry to assigned slot",
        "Maximize slot utilization across zones",
        "Minimize allocation time",
        "Ensure constraint satisfaction (EV/Bike/Car rules)"
    ],
    "environment": [
        "Parking lot with 3 zones (A, B, C)",
        "30 slots of types: Car, Bike, EV",
        "Vehicles arriving with type attribute",
        "Real-time occupancy state"
    ],
    "actuators": [
        "Assign vehicle to a parking slot",
        "Mark slot as occupied/free",
        "Return allocation result to driver"
    ],
    "sensors": [
        "Vehicle type detector (Car/Bike/EV)",
        "Slot occupancy sensor (free/occupied)",
        "Distance sensor (slot distance from entry)"
    ]
}

# ---------------------------------------------------------------------------
# Environment Analysis (CO1)
# ---------------------------------------------------------------------------
ENVIRONMENT_ANALYSIS = {
    "observability": {
        "type": "Fully Observable",
        "reason": "All slot states are known at all times via in-memory store"
    },
    "determinism": {
        "type": "Deterministic",
        "reason": "Given same vehicle type and slot state, same slot is always assigned"
    },
    "dynamics": {
        "type": "Dynamic",
        "reason": "Other vehicles may park/leave while system is allocating"
    },
    "agents": {
        "type": "Single Agent",
        "reason": "One AI agent manages all allocations"
    }
}

# ---------------------------------------------------------------------------
# Problem Formulation (CO1)
# ---------------------------------------------------------------------------
PROBLEM_FORMULATION = {
    "state": "Set of (slot_id → {occupied: bool, vehicle: str}) mappings",
    "actions": "Assign vehicle V to slot S (if S is free and type-compatible)",
    "goal_state": "Vehicle is assigned to nearest compatible free slot",
    "transition": "State changes: slot S becomes occupied by vehicle V",
    "path_cost": "Sum of edge weights from entry node to slot node"
}


# ---------------------------------------------------------------------------
# Data Classes (CO1)
# ---------------------------------------------------------------------------
@dataclass
class ParkingSlot:
    slot_id: str
    zone: str                         # A, B, or C
    slot_type: str                    # Car, Bike, EV
    distance_from_entry: float        # heuristic h(n)
    is_occupied: bool = False
    vehicle_id: Optional[str] = None
    row: int = 0
    col: int = 0

    def to_dict(self) -> Dict:
        return {
            "slot_id": self.slot_id,
            "zone": self.zone,
            "slot_type": self.slot_type,
            "distance_from_entry": self.distance_from_entry,
            "is_occupied": self.is_occupied,
            "vehicle_id": self.vehicle_id,
            "row": self.row,
            "col": self.col
        }


@dataclass
class Vehicle:
    vehicle_id: str
    vehicle_type: str   # Car, Bike, EV
    entry_time: float = field(default_factory=time.time)

    def to_dict(self) -> Dict:
        return {
            "vehicle_id": self.vehicle_id,
            "vehicle_type": self.vehicle_type,
            "entry_time": self.entry_time
        }


# ---------------------------------------------------------------------------
# Graph Representation (CO1 – Knowledge Representation)
# Slots are nodes; edges connect entry to slots with weighted distances.
# ---------------------------------------------------------------------------
@dataclass
class ParkingGraph:
    nodes: Dict[str, ParkingSlot] = field(default_factory=dict)
    # adjacency: node_id -> list of (neighbor_id, edge_weight)
    edges: Dict[str, List[tuple]] = field(default_factory=dict)

    def add_node(self, slot: ParkingSlot):
        self.nodes[slot.slot_id] = slot
        if slot.slot_id not in self.edges:
            self.edges[slot.slot_id] = []

    def add_edge(self, from_id: str, to_id: str, weight: float):
        self.edges.setdefault(from_id, []).append((to_id, weight))
        self.edges.setdefault(to_id, []).append((from_id, weight))

    def neighbors(self, node_id: str) -> List[tuple]:
        return self.edges.get(node_id, [])


# ---------------------------------------------------------------------------
# Sample Data – 30 slots across 3 zones (CO1 & CO2)
# ---------------------------------------------------------------------------
def _build_parking_graph() -> ParkingGraph:
    """Build a graph with ENTRY + 30 parking slots across zones A, B, C."""
    graph = ParkingGraph()

    # Add a virtual ENTRY node
    graph.edges["ENTRY"] = []

    slot_configs = [
        # Zone A – closest (distance 1-10) – Mix of Car & EV
        ("A1", "A", "Car", 1.0, 0, 0), ("A2", "A", "Car", 1.5, 0, 1),
        ("A3", "A", "Car", 2.0, 0, 2), ("A4", "A", "EV",  2.5, 0, 3),
        ("A5", "A", "EV",  3.0, 0, 4), ("A6", "A", "Car", 3.5, 1, 0),
        ("A7", "A", "Car", 4.0, 1, 1), ("A8", "A", "Bike",4.5, 1, 2),
        ("A9", "A", "Bike",5.0, 1, 3), ("A10","A", "Car", 5.5, 1, 4),

        # Zone B – mid-distance (distance 6-14) – Mix of all types
        ("B1", "B", "Car", 6.0, 2, 0), ("B2", "B", "Car", 6.5, 2, 1),
        ("B3", "B", "Bike",7.0, 2, 2), ("B4", "B", "Bike",7.5, 2, 3),
        ("B5", "B", "EV",  8.0, 2, 4), ("B6", "B", "EV",  8.5, 3, 0),
        ("B7", "B", "Car", 9.0, 3, 1), ("B8", "B", "Car", 9.5, 3, 2),
        ("B9", "B", "Bike",10.0,3, 3), ("B10","B", "Car", 10.5,3, 4),

        # Zone C – farthest (distance 11-18) – Mix of Car & Bike
        ("C1", "C", "Car", 11.0,4, 0), ("C2", "C", "Car", 11.5,4, 1),
        ("C3", "C", "Bike",12.0,4, 2), ("C4", "C", "Car", 12.5,4, 3),
        ("C5", "C", "EV",  13.0,4, 4), ("C6", "C", "Car", 13.5,5, 0),
        ("C7", "C", "Bike",14.0,5, 1), ("C8", "C", "Car", 14.5,5, 2),
        ("C9", "C", "Car", 15.0,5, 3), ("C10","C", "Car", 15.5,5, 4),
    ]

    for sid, zone, stype, dist, row, col in slot_configs:
        slot = ParkingSlot(
            slot_id=sid, zone=zone, slot_type=stype,
            distance_from_entry=dist, row=row, col=col
        )
        graph.add_node(slot)
        # Connect ENTRY to each slot with weight = distance
        graph.edges["ENTRY"].append((sid, dist))
        graph.edges.setdefault(sid, []).append(("ENTRY", dist))

    # Add intra-zone edges (neighbouring slots connected)
    zone_slots = {"A": [], "B": [], "C": []}
    for sid, zone, *_ in slot_configs:
        zone_slots[zone].append(sid)

    for zone, slots in zone_slots.items():
        for i in range(len(slots) - 1):
            s1, s2 = slots[i], slots[i + 1]
            w = abs(graph.nodes[s1].distance_from_entry -
                    graph.nodes[s2].distance_from_entry)
            graph.add_edge(s1, s2, round(w, 2))

    logger.info("Parking graph built: %d slots", len(graph.nodes))
    return graph


# ---------------------------------------------------------------------------
# Global in-memory store (no DB)
# ---------------------------------------------------------------------------
class ParkingStore:
    """Single source of truth – plain Python dicts/lists."""

    def __init__(self):
        self.graph: ParkingGraph = _build_parking_graph()
        # vehicle_id -> Vehicle
        self.vehicles: Dict[str, Vehicle] = {}
        # allocation_id -> {vehicle, slot, algorithm, cost, path, nodes_expanded, time}
        self.allocations: List[Dict] = []

    # -- Slot helpers --------------------------------------------------------
    def get_slot(self, slot_id: str) -> Optional[ParkingSlot]:
        return self.graph.nodes.get(slot_id)

    def get_all_slots(self) -> List[ParkingSlot]:
        return list(self.graph.nodes.values())

    def get_free_slots(self, vehicle_type: str) -> List[ParkingSlot]:
        """Return free slots compatible with vehicle_type."""
        return [
            s for s in self.graph.nodes.values()
            if not s.is_occupied and s.slot_type == vehicle_type
        ]

    def occupy_slot(self, slot_id: str, vehicle_id: str) -> bool:
        slot = self.get_slot(slot_id)
        if slot and not slot.is_occupied:
            slot.is_occupied = True
            slot.vehicle_id = vehicle_id
            logger.info("Slot %s occupied by %s", slot_id, vehicle_id)
            return True
        return False

    def free_slot(self, slot_id: str) -> bool:
        slot = self.get_slot(slot_id)
        if slot and slot.is_occupied:
            logger.info("Slot %s freed (was: %s)", slot_id, slot.vehicle_id)
            slot.is_occupied = False
            slot.vehicle_id = None
            return True
        return False

    # -- Stats ---------------------------------------------------------------
    def occupancy_stats(self) -> Dict:
        slots = self.get_all_slots()
        total = len(slots)
        occupied = sum(1 for s in slots if s.is_occupied)
        by_zone = {}
        by_type = {}
        for s in slots:
            by_zone.setdefault(s.zone, {"total": 0, "occupied": 0})
            by_zone[s.zone]["total"] += 1
            if s.is_occupied:
                by_zone[s.zone]["occupied"] += 1
            by_type.setdefault(s.slot_type, {"total": 0, "occupied": 0})
            by_type[s.slot_type]["total"] += 1
            if s.is_occupied:
                by_type[s.slot_type]["occupied"] += 1
        return {
            "total": total, "occupied": occupied,
            "free": total - occupied,
            "by_zone": by_zone, "by_type": by_type
        }


# Singleton store
store = ParkingStore()
