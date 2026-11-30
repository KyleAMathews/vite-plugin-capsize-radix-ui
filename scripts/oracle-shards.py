"""Assign oracle test files to shards so the slowest shard finishes first.

Reads JSON on stdin: {"files": [...], "durations": {file: seconds}, "shards": N,
"seconds": time limit}. Writes {"shards": [[file, ...], ...], "makespan": s,
"optimal": bool} to stdout. Files without a recorded duration take the median.

CP-SAT minimizes the makespan (the longest shard's total time). Greedy
longest-processing-time first seeds it, so a timeout still returns a good plan.
Run with: uv run --with ortools python scripts/oracle-shards.py < plan.json
"""

import json
import statistics
import sys

from ortools.sat.python import cp_model


def main() -> None:
    request = json.load(sys.stdin)
    files = request["files"]
    shards = max(1, min(int(request["shards"]), len(files)))
    known = [request["durations"][f] for f in files if f in request["durations"]]
    fallback = statistics.median(known) if known else 60.0
    # Integer milliseconds keep the model exact.
    cost = [
        max(1, round(1000 * request["durations"].get(f, fallback))) for f in files
    ]

    # Greedy longest-processing-time first: the hint and the fallback.
    greedy = [0] * len(files)
    loads = [0] * shards
    for i in sorted(range(len(files)), key=lambda i: -cost[i]):
        s = loads.index(min(loads))
        greedy[i] = s
        loads[s] += cost[i]

    model = cp_model.CpModel()
    assign = [
        [model.new_bool_var(f"x{i}_{s}") for s in range(shards)]
        for i in range(len(files))
    ]
    makespan = model.new_int_var(max(cost), sum(cost), "makespan")
    for i, row in enumerate(assign):
        model.add_exactly_one(row)
        for s, var in enumerate(row):
            model.add_hint(var, greedy[i] == s)
    for s in range(shards):
        model.add(sum(cost[i] * assign[i][s] for i in range(len(files))) <= makespan)
    # Symmetry: shard loads in non-increasing order.
    load = [
        sum(cost[i] * assign[i][s] for i in range(len(files))) for s in range(shards)
    ]
    for s in range(shards - 1):
        model.add(load[s] >= load[s + 1])
    model.minimize(makespan)

    solver = cp_model.CpSolver()
    solver.parameters.max_time_in_seconds = float(request.get("seconds", 10))
    solver.parameters.num_workers = 8
    status = solver.solve(model)
    if status in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        chosen = [
            next(s for s in range(shards) if solver.value(assign[i][s]))
            for i in range(len(files))
        ]
        span = solver.value(makespan)
    else:
        chosen, span = greedy, max(loads)

    plan = [[] for _ in range(shards)]
    for i in sorted(range(len(files)), key=lambda i: -cost[i]):
        plan[chosen[i]].append(files[i])
    json.dump(
        {
            "shards": [p for p in plan if p],
            "makespan": span / 1000,
            "optimal": status == cp_model.OPTIMAL,
            "fallbackSeconds": fallback,
        },
        sys.stdout,
    )


if __name__ == "__main__":
    main()
