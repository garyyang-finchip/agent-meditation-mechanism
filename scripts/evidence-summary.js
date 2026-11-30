#!/usr/bin/env node
"use strict";

/**
 * Collects the forge broadcast records of an evidence run into deployments/<network>.json.
 *
 *   node scripts/evidence-summary.js <network>
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const network = process.argv[2] || "anvil";
const outDir = path.join(ROOT, "deployments", network);
const state = JSON.parse(fs.readFileSync(path.join(outDir, "state.json"), "utf8"));

function readSnapshot(label) {
  const p = path.join(outDir, `state-${label}.json`);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
}

function readJson(p) {
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
}

/** ERC-165 identifiers of the interfaces the deployed registry reports, from the vectors. */
function interfaceIds() {
  const v = readJson(path.join(ROOT, "assets", "erc-agent-meditation", "vectors", "interface.json"));
  if (!v) return null;
  return {
    IAgentMeditation: v.interfaceId,
    IAgentMeditationStart: v.extensions?.IAgentMeditationStart?.interfaceId ?? null,
  };
}

/**
 * Every transaction forge broadcast against this run's registry, from all of forge's records of the run (the
 * `-latest.json` file of each script function and its timestamped copies), so that a step that was resumed after a
 * partial broadcast keeps the transactions it sent the first time. Records of other registries (earlier runs) and
 * transactions that were never sent (no hash) are left out; duplicates are merged by hash.
 */
function collectBroadcasts(registry) {
  const root = path.join(ROOT, "broadcast", "Evidence.s.sol");
  if (!fs.existsSync(root)) return [];
  const reg = String(registry).toLowerCase();
  // A local chain reuses addresses across runs; the marker written when phase A starts excludes older records.
  const marker = path.join(outDir, "run-started");
  const since = fs.existsSync(marker) ? fs.statSync(marker).mtimeMs - 1000 : 0;
  const byHash = new Map();
  for (const chainId of fs.readdirSync(root)) {
    const dir = path.join(root, chainId);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const file of fs.readdirSync(dir).sort()) {
      const m = file.match(/^(.+)-(latest|\d+)\.json$/);
      if (!m || fs.statSync(path.join(dir, file)).mtimeMs < since) continue;
      const run = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
      const txs = run.transactions || [];
      const touchesRegistry = txs.some(
        (t) =>
          String(t.transaction?.to || "").toLowerCase() === reg || String(t.contractAddress || "").toLowerCase() === reg
      );
      if (!touchesRegistry) continue;
      const receipts = new Map((run.receipts || []).map((r) => [r.transactionHash, r]));
      for (const t of txs) {
        if (!t.hash) continue; // prepared but never sent
        const r = receipts.get(t.hash) || {};
        const prev = byHash.get(t.hash);
        const entry = {
          phase: m[1],
          chainId: Number(chainId),
          type: t.transactionType,
          contract: t.contractName || null,
          function: t.function || null,
          from: t.transaction?.from || null,
          to: t.transaction?.to || t.contractAddress || null,
          hash: t.hash,
          blockNumber: r.blockNumber ? Number(r.blockNumber) : null,
          gasUsed: r.gasUsed ? Number(r.gasUsed) : null,
          status: r.status || null,
        };
        if (!prev || (prev.blockNumber === null && entry.blockNumber !== null)) byHash.set(t.hash, entry);
      }
    }
  }
  return [...byHash.values()];
}

/** Transactions recorded without a receipt (a broadcast that stopped early) get theirs from the endpoint. */
async function fillReceipts(txs) {
  const missing = txs.filter((t) => t.blockNumber === null);
  if (missing.length === 0 || !process.env.RPC_URL) return;
  const {ethers} = require("ethers");
  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
  for (const t of missing) {
    const r = await provider.getTransactionReceipt(t.hash);
    if (!r) continue;
    t.blockNumber = r.blockNumber;
    t.gasUsed = Number(r.gasUsed);
    t.status = `0x${r.status.toString(16)}`;
  }
}

async function main() {
  const transactions = collectBroadcasts(state.registry);
  await fillReceipts(transactions);
  transactions.sort((a, b) => (a.blockNumber || 0) - (b.blockNumber || 0));

  const summary = {
    network,
    registry: state.registry,
    actors: {agent: state.agent, controller: state.controller, operator: state.operator},
    interfaces: interfaceIds(),
    snapshots: {
      afterPhaseA: readSnapshot("A"),
      afterPhaseA2: readSnapshot("A2"),
      overdue: readSnapshot("overdue"),
      afterPhaseB: readSnapshot("B"),
      afterPhaseB2: readSnapshot("B2"),
      afterPhaseC: readSnapshot("C"),
      afterPhaseD1: readSnapshot("D1"),
      afterPhaseD1b: readSnapshot("D1b"),
      perLayer: readSnapshot("perLayer"),
      final: readSnapshot("final"),
    },
    transactions,
    rejectedCalls: readJson(path.join(outDir, "rejected.json")) || [],
  };

  const outFile = path.join(ROOT, "deployments", `${network}.json`);
  fs.writeFileSync(outFile, JSON.stringify(summary, null, 2) + "\n");
  process.stdout.write(
    `wrote ${path.relative(ROOT, outFile)} (${summary.transactions.length} transactions, ${summary.rejectedCalls.length} rejected calls)\n`
  );
}

main().catch((err) => {
  process.stderr.write(`${err.message || err}\n`);
  process.exit(1);
});
