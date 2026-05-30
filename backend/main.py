"""
main.py
-------
FastAPI backend for Smart Parking Allocation System.
All data stored in Python dicts/lists via ParkingStore.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import logging

from models.parking_data import store, PEAS_MODEL, ENVIRONMENT_ANALYSIS, PROBLEM_FORMULATION
from algorithms.bfs import bfs_search
from algorithms.dfs import dfs_search
from algorithms.ucs import ucs_search
from algorithms.greedy import greedy_search
from algorithms.astar import astar_search
from csp.backtracking import backtracking_search
from csp.mrv import mrv_search
from csp.forward_checking import forward_checking_search

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Smart Parking AI System", version="1.0.0")

# Allow React frontend on port 5173
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Pydantic request models ──────────────────────────────────────────────────

class SearchRequest(BaseModel):
    vehicle_id: str
    vehicle_type: str          # Car | Bike | EV
    algorithm: str             # bfs | dfs | ucs | greedy | astar | all
    allocate: bool = False     # if True, physically occupy the slot

class CSPRequest(BaseModel):
    vehicles: List[dict]       # [{"vehicle_id": ..., "vehicle_type": ...}]
    csp_algorithm: str         # backtracking | mrv | forward_checking
    allocate: bool = False

class FreeSlotRequest(BaseModel):
    slot_id: str

# ── Helper ───────────────────────────────────────────────────────────────────

ALGO_MAP = {
    "bfs":     bfs_search,
    "dfs":     dfs_search,
    "ucs":     ucs_search,
    "greedy":  greedy_search,
    "astar":   astar_search,
}

# ── Routes ───────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "Smart Parking AI System running"}


# ── Parking lot data ─────────────────────────────────────────────────────────

@app.get("/slots")
def get_all_slots():
    """Return all parking slots with their current state."""
    return {
        "slots": [s.to_dict() for s in store.get_all_slots()],
        "stats": store.occupancy_stats()
    }


@app.get("/stats")
def get_stats():
    return store.occupancy_stats()


# ── AI Info (CO1) ────────────────────────────────────────────────────────────

@app.get("/peas")
def get_peas():
    return {
        "peas": PEAS_MODEL,
        "environment_analysis": ENVIRONMENT_ANALYSIS,
        "problem_formulation": PROBLEM_FORMULATION
    }


@app.get("/graph")
def get_graph():
    """Return graph edges for knowledge representation visualization."""
    edges = []
    for from_node, neighbors in store.graph.edges.items():
        for to_node, weight in neighbors:
            edges.append({
                "from": from_node, "to": to_node, "weight": weight
            })
    return {
        "nodes": [s.to_dict() for s in store.get_all_slots()],
        "edges": edges
    }


# ── Search Algorithms (CO2) ──────────────────────────────────────────────────

@app.post("/search")
def run_search(req: SearchRequest):
    """
    Run one or all search algorithms for the given vehicle type.
    Optionally allocates the slot found by the selected/primary algorithm.
    """
    algo = req.algorithm.lower()
    graph = store.graph

    if algo == "all":
        # Run all 5 algorithms and return comparison
        results = []
        for name, fn in ALGO_MAP.items():
            r = fn(graph, req.vehicle_type)
            results.append(r)

        # Allocate using A* result if requested
        primary = next((r for r in results if r["algorithm"] == "A*"), None)
        if req.allocate and primary and primary["success"]:
            slot_id = primary["selected_slot"]
            store.occupy_slot(slot_id, req.vehicle_id)
            store.vehicles[req.vehicle_id] = {
                "vehicle_id": req.vehicle_id,
                "vehicle_type": req.vehicle_type
            }

        return {"comparison": results, "allocated_by": "A*" if req.allocate else None}

    if algo not in ALGO_MAP:
        raise HTTPException(400, f"Unknown algorithm '{algo}'. Use: bfs|dfs|ucs|greedy|astar|all")

    result = ALGO_MAP[algo](graph, req.vehicle_type)

    if req.allocate and result["success"]:
        slot_id = result["selected_slot"]
        if not store.occupy_slot(slot_id, req.vehicle_id):
            raise HTTPException(409, f"Slot {slot_id} was taken concurrently")
        store.vehicles[req.vehicle_id] = {
            "vehicle_id": req.vehicle_id,
            "vehicle_type": req.vehicle_type
        }
        store.allocations.append({
            "vehicle_id": req.vehicle_id,
            "slot_id": slot_id,
            "algorithm": result["algorithm"],
            "cost": result["total_cost"]
        })

    return result


# ── CSP Allocation (CO3) ─────────────────────────────────────────────────────

@app.post("/csp")
def run_csp(req: CSPRequest):
    """
    Run CSP allocation for a batch of vehicles.
    Returns assignments and constraint failure explanations.
    """
    vehicles = req.vehicles
    algo = req.csp_algorithm.lower()
    graph = store.graph

    if algo == "backtracking":
        result = backtracking_search(vehicles, graph)
    elif algo == "mrv":
        result = mrv_search(vehicles, graph)
    elif algo == "forward_checking":
        result = forward_checking_search(vehicles, graph)
    else:
        raise HTTPException(400, f"Unknown CSP algorithm '{algo}'")

    # Physically allocate if requested
    if req.allocate and result["success"]:
        for vid, slot_id in result["assignment"].items():
            store.occupy_slot(slot_id, vid)

    return result


@app.post("/csp/all")
def run_all_csp(req: CSPRequest):
    """Run all 3 CSP algorithms and return comparison."""
    vehicles = req.vehicles
    graph = store.graph
    results = []
    for algo_name in ["backtracking", "mrv", "forward_checking"]:
        if algo_name == "backtracking":
            r = backtracking_search(vehicles, graph)
        elif algo_name == "mrv":
            r = mrv_search(vehicles, graph)
        else:
            r = forward_checking_search(vehicles, graph)
        results.append(r)
    return {"comparison": results}


# ── Slot management ──────────────────────────────────────────────────────────

@app.post("/slots/free")
def free_slot(req: FreeSlotRequest):
    """Free a slot (vehicle left)."""
    if store.free_slot(req.slot_id):
        return {"message": f"Slot {req.slot_id} is now free", "success": True}
    raise HTTPException(400, f"Slot {req.slot_id} is not occupied or doesn't exist")


@app.post("/reset")
def reset_all():
    """Reset all slots to free (demo/testing helper)."""
    for slot in store.get_all_slots():
        slot.is_occupied = False
        slot.vehicle_id = None
    store.vehicles.clear()
    store.allocations.clear()
    return {"message": "All slots reset", "success": True}


@app.get("/allocations")
def get_allocations():
    return {"allocations": store.allocations}
