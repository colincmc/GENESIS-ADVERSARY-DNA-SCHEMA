/* ── GENESIS-ADVERSARY-DNA-SCHEMA — Express Server ───────────────── */
/* Adversary DNA sequencing service. Maps adversary behaviours to      */
/* genetic sequences. Alignment, mutation tracking, lineage analysis.  */
/* Feeds Parabricks on GPU for high-speed pattern matching.            */

import express from "express";
import { SequencerService } from "./services/sequencer.service";
import { AdversaryClass } from "./types";

const app = express();
app.use(express.json({ limit: "10mb" }));

const PORT = parseInt(process.env.PORT || "8788", 10);
const sequencer = new SequencerService();

/* ── Health & State ──────────────────────────────────────────────── */

app.get("/health", (_req, res) => {
  const state = sequencer.getState();
  res.json({
    service: "genesis-adversary-dna-schema",
    status: "UP",
    totalSequences: state.totalSequences,
    totalGenes: state.totalGenes,
    activeLineages: state.activeLineages,
    totalMutations: state.totalMutationsDetected,
    uptime: state.uptime,
  });
});

app.get("/state", (_req, res) => {
  res.json(sequencer.getState());
});

/* ── Sequencing ──────────────────────────────────────────────────── */

app.post("/sequence", (req, res) => {
  const { adversaryId, adversaryClass, observations, exchange, pair } = req.body;
  if (!adversaryId || !adversaryClass || !Array.isArray(observations)) {
    return res.status(400).json({ error: "adversaryId, adversaryClass, and observations[] required" });
  }
  const seq = sequencer.sequence(adversaryId, adversaryClass as AdversaryClass, observations, exchange || "unknown", pair || "UNKNOWN");
  res.status(201).json(seq);
});

app.get("/sequence/:id", (req, res) => {
  const seq = sequencer.getSequence(req.params.id);
  if (!seq) return res.status(404).json({ error: "Sequence not found" });
  res.json(seq);
});

app.get("/sequences/adversary/:adversaryId", (req, res) => {
  const sequences = sequencer.getSequencesForAdversary(req.params.adversaryId);
  res.json({ adversaryId: req.params.adversaryId, count: sequences.length, sequences });
});

/* ── Alignment ───────────────────────────────────────────────────── */

app.post("/align", (req, res) => {
  const { sequenceIdA, sequenceIdB } = req.body;
  if (!sequenceIdA || !sequenceIdB) {
    return res.status(400).json({ error: "sequenceIdA and sequenceIdB required" });
  }
  const result = sequencer.align(sequenceIdA, sequenceIdB);
  if (!result) return res.status(404).json({ error: "One or both sequences not found" });
  res.json(result);
});

app.get("/alignment/:id", (req, res) => {
  const alignment = sequencer.getAlignment(req.params.id);
  if (!alignment) return res.status(404).json({ error: "Alignment not found" });
  res.json(alignment);
});

/* ── Lineage ─────────────────────────────────────────────────────── */

app.get("/lineage/:adversaryId", (req, res) => {
  const tree = sequencer.getLineage(req.params.adversaryId);
  if (!tree) return res.status(404).json({ error: "No lineage found for adversary" });
  res.json(tree);
});

/* ── Genome Library ──────────────────────────────────────────────── */

app.get("/genes", (_req, res) => {
  res.json(sequencer.getAllGenes());
});

app.get("/genes/:id", (req, res) => {
  const gene = sequencer.getGene(req.params.id);
  if (!gene) return res.status(404).json({ error: "Gene not found" });
  res.json(gene);
});

app.post("/genes", (req, res) => {
  const { geneId, name, nucleotides, minLength, description, severity, associatedClasses, countermeasures } = req.body;
  if (!name || !Array.isArray(nucleotides) || !description) {
    return res.status(400).json({ error: "name, nucleotides[], and description required" });
  }
  const gene = {
    geneId: geneId || `GENE-${Date.now()}`,
    name,
    nucleotides,
    minLength: minLength || Math.ceil(nucleotides.length * 0.6),
    description,
    severity: severity || 3,
    associatedClasses: associatedClasses || [],
    countermeasures: countermeasures || [],
  };
  sequencer.addGene(gene);
  res.status(201).json(gene);
});

app.get("/genome", (_req, res) => {
  res.json(sequencer.getGenomeLibrary());
});

/* ── Encode (test endpoint — raw observation → nucleotides) ──────── */

app.post("/encode", (req, res) => {
  const observation = req.body;
  if (!observation) return res.status(400).json({ error: "BehaviourObservation required" });
  const nucleotides = sequencer.encodeObservation(observation);
  res.json({ nucleotides, count: nucleotides.length });
});

/* ── Gene Search (find genes in arbitrary nucleotide sequence) ───── */

app.post("/find-genes", (req, res) => {
  const { nucleotides } = req.body;
  if (!Array.isArray(nucleotides)) return res.status(400).json({ error: "nucleotides[] required" });
  const matches = sequencer.findGenes(nucleotides);
  res.json({ matches, count: matches.length });
});

/* ── Start ───────────────────────────────────────────────────────── */

app.listen(PORT, () => {
  console.log(`[ADVERSARY-DNA] Listening on port ${PORT}`);
  console.log(`[ADVERSARY-DNA] Genome library: ${sequencer.getAllGenes().length} known genes`);
  console.log(`[ADVERSARY-DNA] Nucleotide alphabet: 30 behaviours across 6 categories`);
});
