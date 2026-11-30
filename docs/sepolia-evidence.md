# Sepolia evidence run

Run date: 2026-11-30, 16:53 to 17:31 UTC (blocks 12244738 to 12244911). Record: [`deployments/sepolia.json`](../deployments/sepolia.json). Registry: revision 5, the merged text of ERC-8490 (core interface `0xe5b77145`, recorded-start extension `0xb17415a3`). Driver: `bash scripts/evidence-run.sh sepolia` with `script/Evidence.s.sol`, phases A to B at repository state v0.6.2 and, after the first attempt stopped inside phase B, the rest at v0.6.3 resumed from phase B (see the notes below). All times in this document are UTC on 2026-11-30; the raw clock values are in the record.

The first run, with revision 1 of the registry at `0x184dF595404414f91aD11986C47B9a539eF9559f` on 2026-11-09, is archived in [`sepolia-evidence-2026-11-09.md`](sepolia-evidence-2026-11-09.md) and [`deployments/sepolia-2026-11-09.json`](../deployments/sepolia-2026-11-09.json); that instance stays on chain.

## Deployment

| Item | Value |
| --- | --- |
| Registry `AgentMeditationRegistry` | `0x2467C660ee34da68BbcF20c61E0D14b49347dD46` |
| Creation transaction | `0xaa5e04b2b017118537c11a78e2d43db1c1303857d9a9e6bd7f71f063cc021912` (block 12244738) |
| Source verification | Sourcify, chain 11155111: `match` for creation and runtime bytecode (the build sets `bytecode_hash = "none"` and `cbor_metadata = false`, so no metadata hash is available for an exact match) |
| Interfaces reported | `supportsInterface` true for `IAgentMeditation` (`0xe5b77145`) and `IAgentMeditationStart` (`0xb17415a3`) in every snapshot |
| Compiler | solc 0.8.28, optimizer 200 runs, EVM `cancun` |
| Clock | `mode=timestamp` |
| Subject (agent) | `0x05D01638a215413910cF3A40d9BdA230dA8b82E1` |
| Controller | `0xE137daf9447fF49C53b12692A0881f1815755e91` (rights: floor, demand, revoke operators) |
| Operator | `0xA05b0F1796151c8a46d74Ec0A753231591DEDfcf` (permissions: report, pulse) |
| Deployer | `0xfa07f7a6D9e03c1De0f7241463c9dcAB76822080` |

The actor keys are the ones generated for the first run and hold no other role; phase A topped each actor up to its funding target.

## Policies and floor used

The subject enrolled with the worked-example baseline (`assets/erc-agent-meditation/examples/mcp-timeout-cycle/baseline/`, policy hash `0x5dfdd440…41d9`) and evidence-friendly intervals: all four layers supported and required; `maxInterval` 600 / 1800 / 3600 / 7200 seconds for layers 0 to 3; `dueWindow` 120 s; `pulseInterval` 300 s; all triggers allowed. The controller's floor requires layer 0 every 300 s and a pulse every 120 s. Policy version 2 (phase C) changes only the disclosure level; policy version 3 (phase D1b) also forbids the `SELF` trigger.

## Transactions

| # | Block | Phase | Actor | Call | Gas used | Hash |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 12244738 | A | deployer | create `AgentMeditationRegistry` | 30,330,563 | `0xaa5e04b2…21912` |
| 2 | 12244739 | A | deployer | top up agent | 21,000 | `0xa026bf40…f7ef6` |
| 3 | 12244740 | A | deployer | top up controller | 21,000 | `0x1b136efe…18ea1` |
| 4 | 12244742 | A | deployer | top up operator | 21,000 | `0x38c13205…37571` |
| 5 | 12244744 | A | agent | `enroll` (baseline, policy v1, controller with all rights) | 2,237,734 | `0x366fb118…c5d01` |
| 6 | 12244745 | A | agent | `setOperator` (report + pulse) | 130,938 | `0xce8a5f48…c3d89` |
| 7 | 12244748 | A2 | operator | `pulse` | 48,053 | `0x69cd8c86…d0fb3` |
| 8 | 12244749 | A2 | operator | `report`: worked-example cycle, scope 0x0F, completed 0x0F, ops 0x0456, EVENT | 321,574 | `0x1f7cea42…dd128` |
| 9 | 12244750 | A2 | controller | `setFloor` (layer 0 every 300 s, pulse every 120 s) | 255,068 | `0x663a5cb0…345dd` |
| 10 | 12244751 | A2 | controller | `demand` (layer 3 within 600 s) | 134,445 | `0xa015aa0f…8fb19` |
| 11 | 12244780 | B | agent | `report`: layer 3 adopts the candidate strategy, COMMANDED (clears the demand) | 241,302 | `0x62a679fc…41858` |
| 12 | 12244873 | B2 | operator | `report`: layer 0 refresh, SCHEDULED | 244,598 | `0x323e7025…d0e0f` |
| 13 | 12244875 | C | agent | `report`: layers 0 and 3 restored to the state of version 2, `restoresVersion = 2`, SELF | 274,797 | `0xb166fcf0…dd6ae` |
| 14 | 12244876 | C | agent | `setPolicy` (version 2, disclosure = summary) | 605,662 | `0xe98827f5…51afb` |
| 15 | 12244877 | C | operator | `pulse` | 48,005 | `0x30a40157…48482` |
| 16 | 12244879 | D1 | agent | `begin`: start of the next cycle recorded at 17:24:00 | 130,792 | `0x2d011523…f312a` |
| 17 | 12244880 | D1 | controller | `demand` (layer 2 by 17:53:48) | 134,445 | `0x3da88694…3b031` |
| 18 | 12244884 | D1b | agent | `setPolicy` (version 3, `SELF` forbidden); the subject's open start survives | 606,042 | `0xa601c243…0ed9f` |
| 19 | 12244908 | D2 | agent | `report`: cycle pinned to the recorded start, version 2, SELF, layers 0 and 2, layer 0 completed at 17:24:00 and layer 2 at 17:29:24 | 126,027 | `0x489eee26…f2d43` |
| 20 | 12244910 | D3 | operator | `report`: layer 0 refresh under version 3, SCHEDULED | 110,402 | `0x91b5fd00…3641b` |
| 21 | 12244911 | D3 | operator | `pulse` | 48,005 | `0xe45172a4…812be` |

Twenty-one transactions, all successful, 36,091,452 gas in total. Full hashes are in `deployments/sepolia.json`.

## Rejected calls

Four calls that the registry must reject were encoded in phase D1b against the state after the tightening, checked with `eth_call` against their expected error, and then sent as transactions with a fixed gas limit. Each passes every check before the one it demonstrates; each failed on chain (status 0).

| Revision | Block | Actor | Call | Error | Gas used | Hash |
| --- | --- | --- | --- | --- | --- | --- |
| 2 | 12244886 | operator | record whose reported start is one second before the previous cycle's end, under the version that governed that start | `StartBeforePreviousCycle()` | 66,456 | `0x5c46637e…6a1f4` |
| 3 | 12244887 | agent | policy version that drops layer 2 while the controller's demand on it is outstanding | `LayerUnderObligation(2)` | 50,072 | `0xda371921…fa2a7` |
| 4 | 12244888 | operator | `SELF` record started in the gap before the tightening, claiming version 2, not pinned to a recorded start | `TriggerNotAllowed()` (rule 8, current version) | 66,456 | `0x51fe687d…3227a` |
| 5 | 12244889 | operator | late record that fits versions 2 and 3, with a layer completion time before the cycle's start | `InvalidCompletionTime(1)` | 66,456 | `0x6c328b07…a81bd` |

## Registry state at each point

`overdue`, `perLayer` and `final` are read-only runs against the chain after the preceding transactions were mined, as are the snapshots of phase B and phase D1b, which read the state left by the steps before them; the other phase snapshots are the reads of the script run that produced the phase.

| Point | Time | State version | Records | Policy / floor | Root | Signal | L0 | L1 | L2 | L3 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| after A | 16:53:12 | 1 | 0 | 1 / 0 | `0x090e63d6…` (baseline) | PRESENT | FRESH, never completed | FRESH, never | FRESH, never | FRESH, never |
| after A2 | 16:55:24 | 2 | 2 | 1 / 1 | `0x9918ebff…` (worked-example post state) | PRESENT | FRESH, completed 16:55:24, deadline 17:00:24 (floor) | FRESH, deadline 17:25:24 | FRESH | FRESH, deadline set by the demand |
| overdue | 17:01:48 | 2 | 2 | 1 / 1 | `0x9918ebff…` | SILENT since 16:58:00 | OVERDUE (deadline 17:00:24 passed) | FRESH | FRESH | FRESH (demand ahead) |
| after B | 17:22:12 | 3 | 3 | 1 / 1 | `0x313cd1ec…` | SILENT | OVERDUE | FRESH | FRESH | FRESH, completed 17:01:48, demand cleared |
| after B2 | 17:22:12 | 4 | 4 | 1 / 1 | `0x526cb627…` | PRESENT | FRESH, completed 17:22:12 | FRESH | FRESH | FRESH |
| after C | 17:22:48 | 5 | 6 | 2 / 1 | `0x9918ebff…` (= `rootAt(2)`) | PRESENT | FRESH, commitment back to the v2 value | FRESH | FRESH | FRESH, commitment back to the v2 value |
| after D1b | 17:24:48 | 5 | 6 | 3 / 1 | `0x9918ebff…` | PRESENT | FRESH | DUE | FRESH, demand made 17:24:12, deadline 17:53:48 | FRESH |
| perLayer | 17:30:12 | 5 | 7 | 3 / 1 | `0x9918ebff…` | PRESENT | OVERDUE, completed 17:24:00 under v2, deadline 17:29:00 | OVERDUE (deadline 17:25:24, see the notes) | FRESH, completed 17:29:24 under v2, demand cleared | FRESH |
| final | 17:30:48 | 5 | 9 | 3 / 1 | `0x9918ebff…` | PRESENT | FRESH, completed 17:30:12 under v3 | OVERDUE | FRESH | FRESH |

The open start was recorded at 17:24:00 by the subject, was still open after policy version 3 (snapshot after D1b), and was consumed by the pinned record (closed at `perLayer`). `lastCycleEndedAt` is 17:29:24 at `perLayer` and 17:30:12 at `final`.

## What the run demonstrates

The phases repeated from the first run:

1. **Enrollment is not maintenance.** After phase A every required layer is `FRESH` but flagged never completed, with deadlines counted from the enrollment time.
2. **Per-layer completion and change are separate.** The worked-example cycle completes all four layers and changes three; layer 3 keeps its commitment while its completion time moves.
3. **Floor and demand take effect without touching state.** The controller's floor lowers layer 0's deadline to 300 s after its completion and tracks the pulse at 120 s; the demand puts layer 3 on the demanded time. The state version stays 2.
4. **Pulse is not maintenance, and activity is not timeliness.** At the overdue point the registry reports layer 0 `OVERDUE` and the signal `SILENT`, with layers 1 to 3 still `FRESH`.
5. **A completion clears a demand only when it comes after it.** The layer-3 cycle in phase B clears the demand on layer 3.
6. **Rollback is a new version.** Phase C restores layers 0 and 3 to their version-2 commitments; the registry accepts `restoresVersion = 2` because the resulting root equals `rootAt(2)`, and the state version advances to 5.

Phase D, one point per revision:

7. **Revision 2, cycles are sequential.** A record whose reported start lies one second before the previous cycle's end is rejected with `StartBeforePreviousCycle()`, although the policy version it claims governed that start.
8. **Revision 3, layers under obligation stay in the policy.** With the controller's demand on layer 2 outstanding, a policy version without layer 2 is rejected with `LayerUnderObligation(2)`.
9. **Revision 4, the current version and the recorded start.** After policy version 3 forbids the `SELF` trigger, an operator's record that claims version 2 with a start in the gap before the tightening is rejected with `TriggerNotAllowed()` by rule 8. The subject's record pinned to the start it recorded before the tightening is accepted under version 2 with the `SELF` trigger, and consumes that start.
10. **Revision 5, per-layer completion times.** The pinned record completes layer 0 at its start (17:24:00) and layer 2 at its end (17:29:24). Right after it, layer 0 reads `OVERDUE` (deadline 17:29:00) while layer 2 is `FRESH`: a cycle that closed a minute earlier lends no freshness to a layer that finished five minutes before its end. The demand on layer 2, made at 17:24:12, is cleared by layer 2's completion time. A record whose layer completion time lies before its own start is rejected with `InvalidCompletionTime(1)`.

## Notes

**The first attempt stopped inside phase B.** Phase B then sent the subject's layer-3 cycle and the operator's layer-0 refresh in one step, the second built on the first. The layer-3 cycle was mined (block 12244780), but the endpoint answered the gas estimate for the layer-0 refresh from a node that had not yet seen it, which reverted with `BaseVersionMismatch()`, and forge gave up. Repository version 0.6.3 splits the two records into phases B and B2, makes both send nothing when their cycle is already registered, and pauses after every step on live networks; the run was resumed from phase B twenty minutes later. Phase B sent nothing, phase B2 sent the layer-0 refresh, and the summary kept the layer-3 cycle from the first attempt.

**Layer 1 reads overdue at the end.** Layer 1 was last completed by the worked-example cycle at 16:55:24 and has a 30-minute interval. During the pause its deadline passed at 17:25:24, so it reads `DUE` after phase D1b and `OVERDUE` at `perLayer` and `final`. This is the registry reporting that layer 1 was not maintained within its interval; it is unrelated to the pinned cycle, which did not cover layer 1.

**Gas schedule.** On Sepolia's current gas schedule the registry deployment used 30,330,563 gas (the node's estimate was 30,572,449) and `enroll` 2,237,734; the driver therefore takes every gas limit from the node's `eth_estimateGas` on live networks, with a 1.5x margin. At the gas price of the day (about 10 wei) the whole run cost well under 0.001 ETH.

## Reproducing the reads

```bash
cast call 0x2467C660ee34da68BbcF20c61E0D14b49347dD46 "headOf(address)" 0x05D01638a215413910cF3A40d9BdA230dA8b82E1 --rpc-url $RPC_URL
cast call 0x2467C660ee34da68BbcF20c61E0D14b49347dD46 "checkpointOf(address,uint8)" 0x05D01638a215413910cF3A40d9BdA230dA8b82E1 0 --rpc-url $RPC_URL
cast call 0x2467C660ee34da68BbcF20c61E0D14b49347dD46 "supportsInterface(bytes4)(bool)" 0xe5b77145 --rpc-url $RPC_URL
```

Statuses move with the clock: by the time of reading, the short intervals of this run will have made the required layers `OVERDUE` and the signal `SILENT` again, which is the registry describing a subject that stopped maintaining itself after the run. Historical state is in the events of the transactions above; the rejected calls left none.
