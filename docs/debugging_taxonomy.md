# Debugging Taxonomy
| Type | Definition | Example | Impact |
|---|---|---|---|
| Syntax | Violates grammar | Missing bracket | Usually caught before run |
| Runtime | Fails during execution | Null property access | Crash/failure |
| Logic | Wrong algorithm/result | Off-by-one | Silent wrong output |
| Semantic | Valid code means wrong thing | Wrong variable/comparison | Subtle defect |
| Security | Exploitable weakness | SQL injection | Data compromise |
| Concurrency | Timing/interleaving defect | Shared counter race | Nondeterministic state |

Workflow: reproduce → expected/actual → trace → root cause → minimal fix → regression test → full test suite → document evidence. AI proposes hypotheses; the developer verifies them.
