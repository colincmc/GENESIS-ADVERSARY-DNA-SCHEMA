# GENESIS-ADVERSARY-DNA-SCHEMA

**Adversary behaviour sequencing — 30-nucleotide alphabet for MEV/front-run DNA profiling**

**Port:** `8788`

> **NVIDIA Phase 2A** — This service is a GPU-readiness pipe. It defines schemas, formats, and CPU-side logic that will activate when NVIDIA RAPIDS / NeMo / Warp hardware arrives. Phase 0 runs pure TypeScript on CPU.

---

## What It Does

1. Sequences adversary behaviour observations into a 30-nucleotide DNA alphabet across 6 categories (Timing, Positioning, Volume, Intelligence, Evasion, Aggression)
2. Maintains a genome library of 10 pre-loaded known gene patterns (Classic Sandwich, Shadow Trading, Apex Predation, Stealth MEV, Panic Trigger, Wash Cycle, Spoofing Burst, Liquidity Vampire, Time Bandit, Ghost Bid)
3. Performs BLAST-style pairwise sequence alignment with substitution scoring to identify known adversary patterns in the wild
4. Detects mutations (substitution, insertion, deletion) between observed sequences and known genes
5. Tracks adversary lineage trees with parent/child relationships and evolution rate calculation
6. Classifies adversaries into 5 classes: SANDWICH_BOT, FRONT_RUNNER, ARBITRAGE_BOT, LIQUIDITY_SNIPER, UNKNOWN
7. Provides gene search by category, class, or nucleotide substring

---

## Architecture

| File | Purpose | Lines |
|------|---------|-------|
| `src/index.ts` | Express server — 14 endpoints for sequencing, alignment, lineage, genome, encoding | 143 |
| `src/types.ts` | 30 Nucleotide types, Gene, DnaSequence, Mutation, AlignmentResult, LineageTree, GenomeLibrary | 209 |
| `src/services/sequencer.service.ts` | Core engine — observation encoding, sliding window gene matching, BLAST alignment, mutation detection, lineage tracking | 612 |
| `package.json` | Express dependency | 18 |
| `Dockerfile` | node:20.20.0-slim, EXPOSE 8788 | 10 |

---

## Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/health` | Service health + state summary |
| GET | `/state` | Full service state (sequences, alignments, library size) |
| POST | `/sequence` | Sequence a set of behaviour observations into DNA |
| GET | `/sequences` | List all stored DNA sequences (with optional limit) |
| GET | `/sequences/:id` | Get a specific DNA sequence by ID |
| POST | `/align` | Pairwise alignment of two sequences (query + subject) |
| POST | `/align/library` | Align a sequence against the entire genome library |
| GET | `/alignments` | List recent alignment results |
| POST | `/lineage` | Record a parent-child lineage relationship |
| GET | `/lineage/:id` | Get the lineage tree for a sequence |
| GET | `/genome` | Full genome library (known genes + discovered) |
| GET | `/genome/:name` | Get a specific gene by name |
| GET | `/encoding` | Show the nucleotide alphabet and category mappings |
| GET | `/genes/search` | Search genes by category, class, or nucleotide pattern |

---

## Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `PORT` | `8788` | HTTP listen port |
| `MAX_SEQUENCES` | `5000` | Maximum stored DNA sequences |
| `MAX_ALIGNMENTS` | `2000` | Maximum stored alignment results |

---

## Integration

- **Reads from:** Brighton Protocol (adversary behaviour observations), GTC (execution telemetry with adversary indicators)
- **Writes to:** Whiteboard (discovered gene patterns, adversary classifications), GTC (sequencing events)
- **GPU future:** Parabricks-style DNA alignment on GPU (Phase 2+), cuML clustering of adversary behaviour vectors

---

## Current State

- **Phase 0 BUILT** — CPU-side TypeScript, fully operational
- 30-nucleotide alphabet across 6 behavioural categories
- 10 pre-loaded known gene patterns with 5 adversary classes
- BLAST-style local alignment with substitution matrix scoring
- Mutation detection (substitution, insertion, deletion)
- Lineage tracking with evolution rate

---

## Future Editions

1. **Parabricks GPU alignment** — swap CPU BLAST for Parabricks-accelerated Smith-Waterman on GPU
2. **cuML adversary clustering** — DBSCAN/HDBSCAN on nucleotide frequency vectors to discover new adversary families
3. **Real-time streaming** — continuous observation ingestion with sliding window gene detection
4. **Morpheus anomaly pipeline** — feed DNA sequences into Morpheus for novel adversary detection
5. **Cross-chain correlation** — align adversary DNA across chains to track entity migration

---

## Rail Deployment

| Rail | Status | Notes |
|------|--------|-------|
| Rail 1 | BUILT | CPU DNA sequencing, 10 known genes, BLAST alignment |
| Rail 3 | GPU activation | Parabricks alignment, cuML clustering |
| Rail 5+ | Full NVIDIA stack | Real-time streaming DNA, cross-chain adversary tracking |
