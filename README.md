# Smart Parking AI System

AI-powered parking allocation using Search Algorithms (CO2) and CSP (CO3),
with PEAS/Environment analysis (CO1).

## Tech Stack
- **Backend**: Python FastAPI (no DB — pure dicts/lists)
- **Frontend**: React + Tailwind CSS + Recharts

## Quick Start

### Terminal 1 — Backend
```bash
bash start_backend.sh
# OR manually:
cd backend && uvicorn main:app --reload --port 8000
```

### Terminal 2 — Frontend
```bash
bash start_frontend.sh
# OR manually:
cd frontend && npm install && npm run dev
```

Open: **http://localhost:5173**  
API docs: **http://localhost:8000/docs**

---

## Project Structure

```
backend/
  algorithms/
    bfs.py          # Breadth-First Search
    dfs.py          # Depth-First Search
    ucs.py          # Uniform Cost Search
    greedy.py       # Greedy Best-First Search
    astar.py        # A* Search
  csp/
    backtracking.py # CSP Backtracking
    mrv.py          # MRV Heuristic
    forward_checking.py  # Forward Checking
  models/
    parking_data.py # Data models, in-memory store, graph
  main.py           # FastAPI routes

frontend/src/
  components/
    Dashboard.jsx        # Stats overview
    ParkingGrid.jsx      # Visual slot grid
    VehicleForm.jsx      # Vehicle entry form
    SearchResult.jsx     # Algorithm result display
    CSPPanel.jsx         # CSP allocation interface
    PeasPanel.jsx        # CO1 PEAS info panel
    PerformanceChart.jsx # Recharts comparison
  services/api.js        # All HTTP calls
  App.jsx                # Root with tab navigation
```

---

## CO1 – Agent Design
- PEAS Model (Performance, Environment, Actuators, Sensors)
- Environment: Fully Observable, Deterministic, Dynamic
- Knowledge: Graph with 30 slot-nodes + ENTRY node
- Heuristic: `h(n) = slot.distance_from_entry`

## CO2 – Search Algorithms
Each returns: selected slot, traversal path, total cost, nodes expanded, execution time.

| Algorithm | Complete | Optimal | Uses h(n) |
|-----------|----------|---------|-----------|
| BFS       | ✓        | ✗ (weighted) | ✗   |
| DFS       | ✓        | ✗        | ✗         |
| UCS       | ✓        | ✓        | ✗         |
| Greedy    | ✓        | ✗        | ✓         |
| A*        | ✓        | ✓        | ✓         |

**A* formula:** `f(n) = g(n) + h(n)`  
- `g(n)` = actual path cost from ENTRY to node n  
- `h(n)` = slot's distance_from_entry (admissible heuristic)

## CO3 – CSP Allocation
- **Variables**: Vehicles to be allocated
- **Domains**: Free compatible slots per vehicle type
- **Constraints**:
  1. EV → EV slots only
  2. Bike → Bike slots only
  3. Car → Car slots only
  4. One vehicle per slot
  5. Occupied slots excluded

**Algorithms:**
- Backtracking: Try, recurse, undo on failure
- MRV: Pick variable with fewest remaining domain values first
- Forward Checking: Propagate constraints forward; prune dead-ends early

## Parking Lot Layout
- **30 slots** across **3 zones** (A, B, C)
- Zone A (slots A1–A10): closest to entry (1.0–5.5m)
- Zone B (slots B1–B10): mid-distance (6.0–10.5m)
- Zone C (slots C1–C10): farthest (11.0–15.5m)
- Types: Car (18 slots), Bike (7 slots), EV (5 slots)
