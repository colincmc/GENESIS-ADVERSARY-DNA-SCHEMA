/* ── GENESIS-ADVERSARY-DNA-SCHEMA — Sequencer Service ────────────── */
/* Converts raw behaviour observations into DNA sequences.            */
/* Identifies genes, detects mutations, tracks adversary lineage.     */
/* Performs Parabricks-style alignment between sequences.              */

import { randomUUID } from "crypto";
import {
  Nucleotide,
  Gene,
  GeneMatch,
  DnaSequence,
  Mutation,
  MutationType,
  BehaviourObservation,
  AlignmentResult,
  AlignmentRegion,
  LineageTree,
  LineageNode,
  DnaServiceState,
  AdversaryClass,
  GenomeLibrary,
} from "../types";

/* ── Known Gene Library ──────────────────────────────────────────── */
/* Pre-loaded with known adversary strategy patterns.                 */
/* Grows as Whiteboard + Iron Halo identify new strategies.           */

const KNOWN_GENES: Gene[] = [
  {
    geneId: "GENE-001",
    name: "Classic Sandwich",
    nucleotides: ["I_MEMPOOL", "T_FAST", "P_FRONT", "P_BACK", "V_LADDER"],
    minLength: 3,
    description: "Monitors mempool, front-runs with buy, back-runs with sell after victim executes",
    severity: 5,
    associatedClasses: ["MEV_BOT"],
    countermeasures: ["Private mempool (Flashbots Protect)", "Slippage limit", "Batch execution"],
  },
  {
    geneId: "GENE-002",
    name: "Shadow Trading",
    nucleotides: ["I_ORDERBOOK", "T_MEDIUM", "P_SHADOW", "V_LADDER", "E_DELAY"],
    minLength: 3,
    description: "Mirrors target's trading direction with slight delay to exploit momentum",
    severity: 3,
    associatedClasses: ["RETAIL_SWARM", "MEV_BOT"],
    countermeasures: ["Stealth variance", "Order fragmentation", "Temporal smearing"],
  },
  {
    geneId: "GENE-003",
    name: "Apex Predation",
    nucleotides: ["T_FAST", "I_ORDERBOOK", "V_WHALE", "P_COUNTER", "A_PREDATORY"],
    minLength: 4,
    description: "Co-located ultra-fast counter-trading targeting smaller bots",
    severity: 5,
    associatedClasses: ["APEX_PREDATOR"],
    countermeasures: ["Avoid predictable timing", "Multi-venue execution", "Decoy orders"],
  },
  {
    geneId: "GENE-004",
    name: "Spoof & Strike",
    nucleotides: ["V_EMPTY", "I_ORDERBOOK", "T_FAST", "P_FRONT", "V_WHALE"],
    minLength: 4,
    description: "Places fake orders to manipulate price, then strikes in opposite direction",
    severity: 4,
    associatedClasses: ["APEX_PREDATOR", "MEV_BOT"],
    countermeasures: ["Order book depth verification", "Time-weighted analysis", "Ignore thin levels"],
  },
  {
    geneId: "GENE-005",
    name: "Dust Swarm",
    nucleotides: ["V_SWARM", "T_PERIODIC", "E_ROTATE", "E_FRAGMENT", "A_PASSIVE"],
    minLength: 3,
    description: "Many tiny trades from rotating addresses to probe for bot detection thresholds",
    severity: 2,
    associatedClasses: ["RETAIL_SWARM"],
    countermeasures: ["Ignore sub-threshold volume", "Address clustering", "Minimum trade filter"],
  },
  {
    geneId: "GENE-006",
    name: "Internal Front-Run",
    nucleotides: ["I_OFFCHAIN", "T_FAST", "P_FRONT", "V_ICEBERG", "E_PROXY"],
    minLength: 3,
    description: "Exchange uses internal order flow data to front-run customer orders",
    severity: 5,
    associatedClasses: ["EXCHANGE_ITSELF"],
    countermeasures: ["Multi-exchange execution", "Limit order only", "Post-only mode"],
  },
  {
    geneId: "GENE-007",
    name: "Pattern Surveillance",
    nucleotides: ["I_ONCHAIN", "I_OFFCHAIN", "T_SLOW", "A_PASSIVE", "T_STALKING"],
    minLength: 3,
    description: "Regulatory body monitoring trading patterns for wash trading or manipulation signals",
    severity: 3,
    associatedClasses: ["REGULATORY"],
    countermeasures: ["Stealth variance", "Temporal smearing", "Ledger Lite compliance proof"],
  },
  {
    geneId: "GENE-008",
    name: "Morphing Predator",
    nucleotides: ["E_MORPH", "T_FAST", "P_SANDWICH", "E_ROTATE", "A_PREDATORY"],
    minLength: 4,
    description: "Changes strategy mid-execution while rotating addresses — hardest to detect",
    severity: 5,
    associatedClasses: ["APEX_PREDATOR", "MEV_BOT"],
    countermeasures: ["DNA lineage tracking", "Cross-venue correlation", "Behavioural clustering"],
  },
  {
    geneId: "GENE-009",
    name: "Liquidity Vacuum",
    nucleotides: ["I_ORDERBOOK", "V_WHALE", "T_FAST", "V_EMPTY", "A_ACTIVE"],
    minLength: 4,
    description: "Rapidly removes and replaces liquidity to create micro-vacuums for exploitation",
    severity: 4,
    associatedClasses: ["APEX_PREDATOR", "EXCHANGE_ITSELF"],
    countermeasures: ["TWAP execution", "Avoid market orders", "Latency-aware spread filter"],
  },
  {
    geneId: "GENE-010",
    name: "Copy-Cat Swarm",
    nucleotides: ["I_SOCIAL", "T_SLOW", "P_SHADOW", "V_SWARM", "A_PASSIVE"],
    minLength: 3,
    description: "Signal group followers pile into same direction with slight delay",
    severity: 1,
    associatedClasses: ["RETAIL_SWARM"],
    countermeasures: ["Execute before social signal propagates", "Contrarian exit timing"],
  },
];

export class SequencerService {
  private genes: Map<string, Gene> = new Map();
  private sequences: Map<string, DnaSequence> = new Map();
  private alignments: Map<string, AlignmentResult> = new Map();
  private lineages: Map<string, LineageTree> = new Map();  // adversaryId → tree
  private startedAt = Date.now();
  private maxSequences = parseInt(process.env.MAX_SEQUENCES || "5000", 10);
  private maxAlignments = parseInt(process.env.MAX_ALIGNMENTS || "2000", 10);

  constructor() {
    for (const gene of KNOWN_GENES) {
      this.genes.set(gene.geneId, gene);
    }
    console.log(`[DNA] Loaded ${this.genes.size} known genes into genome library`);
  }

  /* ── Observation → Nucleotide Encoding ─────────────────────────── */

  encodeObservation(obs: BehaviourObservation): Nucleotide[] {
    const nucs: Nucleotide[] = [];

    // Timing
    if (obs.timingMs < 1) nucs.push("T_FAST");
    else if (obs.timingMs < 100) nucs.push("T_MEDIUM");
    else if (obs.timingMs < 1000) nucs.push("T_SLOW");
    else nucs.push("T_STALKING");

    // Volume
    if (obs.volumeUsd > 10000) nucs.push("V_WHALE");
    else if (obs.volumeUsd < 10) nucs.push("V_SWARM");
    else nucs.push("V_LADDER");

    // Direction inference
    if (obs.direction === "CANCEL") nucs.push("V_EMPTY");

    // Event type inference
    const et = obs.eventType.toUpperCase();
    if (et.includes("MEMPOOL") || et.includes("PENDING")) nucs.push("I_MEMPOOL");
    if (et.includes("ORDERBOOK") || et.includes("DEPTH")) nucs.push("I_ORDERBOOK");
    if (et.includes("ONCHAIN") || et.includes("BLOCK")) nucs.push("I_ONCHAIN");
    if (et.includes("SOCIAL") || et.includes("SIGNAL")) nucs.push("I_SOCIAL");

    // Metadata-based inference
    const meta = obs.metadata || {};
    if (meta.frontRun || meta.position === "front") nucs.push("P_FRONT");
    if (meta.backRun || meta.position === "back") nucs.push("P_BACK");
    if (meta.sandwich) nucs.push("P_SANDWICH");
    if (meta.shadow || meta.mirror) nucs.push("P_SHADOW");
    if (meta.counter) nucs.push("P_COUNTER");
    if (meta.rotate || meta.newAddress) nucs.push("E_ROTATE");
    if (meta.fragment || meta.splitVenue) nucs.push("E_FRAGMENT");
    if (meta.morph || meta.strategyChange) nucs.push("E_MORPH");
    if (meta.proxy || meta.intermediary) nucs.push("E_PROXY");

    return nucs;
  }

  /* ── Sequence Construction ─────────────────────────────────────── */

  sequence(
    adversaryId: string,
    adversaryClass: AdversaryClass,
    observations: BehaviourObservation[],
    exchange: string,
    pair: string
  ): DnaSequence {
    // Encode all observations to nucleotides
    const allNucleotides: Nucleotide[] = [];
    for (const obs of observations) {
      allNucleotides.push(...this.encodeObservation(obs));
    }

    // Find genes within the sequence
    const geneMatches = this.findGenes(allNucleotides);

    // Detect mutations from previous generation
    const previousSeq = this.getLatestSequence(adversaryId);
    const mutations = previousSeq ? this.detectMutations(previousSeq.nucleotides, allNucleotides) : [];
    const generation = previousSeq ? previousSeq.generation + 1 : 1;

    const seq: DnaSequence = {
      sequenceId: randomUUID(),
      adversaryId,
      adversaryClass,
      nucleotides: allNucleotides,
      genes: geneMatches,
      mutations,
      generation,
      parentSequenceId: previousSeq?.sequenceId || null,
      observedAt: new Date().toISOString(),
      exchange,
      pair,
      confidence: this.calculateConfidence(observations.length, geneMatches.length),
      raw: observations,
    };

    this.sequences.set(seq.sequenceId, seq);
    this.updateLineage(seq);
    this.enforceLimit();

    console.log(`[DNA] Sequenced ${adversaryId}: ${allNucleotides.length} nucleotides, ${geneMatches.length} genes, ${mutations.length} mutations (gen ${generation})`);
    return seq;
  }

  /* ── Gene Finding (Pattern Matching) ───────────────────────────── */

  findGenes(nucleotides: Nucleotide[]): GeneMatch[] {
    const matches: GeneMatch[] = [];

    for (const [, gene] of this.genes) {
      const result = this.alignGeneToSequence(gene, nucleotides);
      if (result) matches.push(result);
    }

    return matches.sort((a, b) => b.matchScore - a.matchScore);
  }

  private alignGeneToSequence(gene: Gene, sequence: Nucleotide[]): GeneMatch | null {
    if (sequence.length < gene.minLength) return null;

    let bestScore = 0;
    let bestStart = 0;
    let bestEnd = 0;
    let bestMatched: Nucleotide[] = [];

    // Sliding window alignment
    for (let i = 0; i <= sequence.length - gene.minLength; i++) {
      let matched = 0;
      const matchedNucs: Nucleotide[] = [];
      let geneIdx = 0;

      for (let j = i; j < sequence.length && geneIdx < gene.nucleotides.length; j++) {
        if (sequence[j] === gene.nucleotides[geneIdx]) {
          matched++;
          matchedNucs.push(sequence[j]);
          geneIdx++;
        }
      }

      const score = matched / gene.nucleotides.length;
      if (matched >= gene.minLength && score > bestScore) {
        bestScore = score;
        bestStart = i;
        bestEnd = Math.min(i + gene.nucleotides.length + (gene.nucleotides.length - matched), sequence.length - 1);
        bestMatched = matchedNucs;
      }
    }

    if (bestScore < 0.5) return null; // Minimum 50% match

    return {
      geneId: gene.geneId,
      geneName: gene.name,
      startIndex: bestStart,
      endIndex: bestEnd,
      matchScore: parseFloat(bestScore.toFixed(3)),
      nucleotidesMatched: bestMatched,
    };
  }

  /* ── Mutation Detection ────────────────────────────────────────── */

  detectMutations(oldSeq: Nucleotide[], newSeq: Nucleotide[]): Mutation[] {
    const mutations: Mutation[] = [];
    const maxLen = Math.max(oldSeq.length, newSeq.length);
    const minLen = Math.min(oldSeq.length, newSeq.length);

    // Substitutions — same position, different nucleotide
    for (let i = 0; i < minLen; i++) {
      if (oldSeq[i] !== newSeq[i]) {
        mutations.push({
          mutationId: randomUUID(),
          type: "SUBSTITUTION",
          position: i,
          oldNucleotides: [oldSeq[i]],
          newNucleotides: [newSeq[i]],
          detectedAt: new Date().toISOString(),
          significance: this.rateMutationSignificance(oldSeq[i], newSeq[i]),
          description: `${oldSeq[i]} → ${newSeq[i]} at position ${i}`,
        });
      }
    }

    // Insertions — new sequence is longer
    if (newSeq.length > oldSeq.length) {
      mutations.push({
        mutationId: randomUUID(),
        type: "INSERTION",
        position: oldSeq.length,
        oldNucleotides: [],
        newNucleotides: newSeq.slice(oldSeq.length),
        detectedAt: new Date().toISOString(),
        significance: newSeq.length - oldSeq.length > 3 ? "HIGH" : "MEDIUM",
        description: `${newSeq.length - oldSeq.length} new behaviours added`,
      });
    }

    // Deletions — new sequence is shorter
    if (newSeq.length < oldSeq.length) {
      mutations.push({
        mutationId: randomUUID(),
        type: "DELETION",
        position: newSeq.length,
        oldNucleotides: oldSeq.slice(newSeq.length),
        newNucleotides: [],
        detectedAt: new Date().toISOString(),
        significance: oldSeq.length - newSeq.length > 3 ? "HIGH" : "MEDIUM",
        description: `${oldSeq.length - newSeq.length} behaviours removed`,
      });
    }

    return mutations;
  }

  private rateMutationSignificance(oldNuc: Nucleotide, newNuc: Nucleotide): Mutation["significance"] {
    // Category change = high significance
    const oldCat = oldNuc.split("_")[0];
    const newCat = newNuc.split("_")[0];
    if (oldCat !== newCat) return "HIGH";

    // Aggression escalation = critical
    if (newNuc === "A_PREDATORY" || newNuc === "A_KAMIKAZE") return "CRITICAL";

    // Evasion change = high
    if (newCat === "E") return "HIGH";

    return "MEDIUM";
  }

  /* ── Sequence Alignment (BLAST-style) ──────────────────────────── */

  align(sequenceIdA: string, sequenceIdB: string): AlignmentResult | null {
    const seqA = this.sequences.get(sequenceIdA);
    const seqB = this.sequences.get(sequenceIdB);
    if (!seqA || !seqB) return null;

    const nucsA = seqA.nucleotides;
    const nucsB = seqB.nucleotides;
    const minLen = Math.min(nucsA.length, nucsB.length);
    const maxLen = Math.max(nucsA.length, nucsB.length);

    if (maxLen === 0) return null;

    // Simple global alignment — count matches, gaps, identity
    let matches = 0;
    const regions: AlignmentRegion[] = [];
    let regionStart = -1;

    for (let i = 0; i < minLen; i++) {
      if (nucsA[i] === nucsB[i]) {
        matches++;
        if (regionStart === -1) regionStart = i;
      } else {
        if (regionStart !== -1 && i - regionStart >= 2) {
          regions.push({
            startA: regionStart,
            endA: i - 1,
            startB: regionStart,
            endB: i - 1,
            score: 1.0,
            matchedGene: this.findGeneInRegion(nucsA.slice(regionStart, i)),
          });
        }
        regionStart = -1;
      }
    }
    // Close final region
    if (regionStart !== -1 && minLen - regionStart >= 2) {
      regions.push({
        startA: regionStart,
        endA: minLen - 1,
        startB: regionStart,
        endB: minLen - 1,
        score: 1.0,
        matchedGene: this.findGeneInRegion(nucsA.slice(regionStart, minLen)),
      });
    }

    const gaps = Math.abs(nucsA.length - nucsB.length);
    const identityPercent = maxLen > 0 ? parseFloat(((matches / maxLen) * 100).toFixed(1)) : 0;
    const score = maxLen > 0 ? parseFloat((matches / maxLen).toFixed(3)) : 0;

    let verdict: AlignmentResult["verdict"];
    if (score > 0.85) verdict = "SAME_ADVERSARY";
    else if (score > 0.60) verdict = "RELATED";
    else if (score > 0.35) verdict = "SIMILAR_STRATEGY";
    else verdict = "UNRELATED";

    const result: AlignmentResult = {
      alignmentId: randomUUID(),
      sequenceA: sequenceIdA,
      sequenceB: sequenceIdB,
      score,
      identityPercent,
      gapCount: gaps,
      alignedLength: minLen,
      matchRegions: regions,
      verdict,
    };

    this.alignments.set(result.alignmentId, result);
    if (this.alignments.size > this.maxAlignments) {
      const oldest = this.alignments.keys().next().value!;
      this.alignments.delete(oldest);
    }

    console.log(`[DNA] Alignment: ${score.toFixed(2)} identity — ${verdict}`);
    return result;
  }

  private findGeneInRegion(nucleotides: Nucleotide[]): string | null {
    for (const [, gene] of this.genes) {
      const match = this.alignGeneToSequence(gene, nucleotides);
      if (match && match.matchScore > 0.7) return gene.name;
    }
    return null;
  }

  /* ── Lineage Tracking ──────────────────────────────────────────── */

  private updateLineage(seq: DnaSequence): void {
    let tree = this.lineages.get(seq.adversaryId);

    if (!tree) {
      tree = {
        adversaryId: seq.adversaryId,
        adversaryClass: seq.adversaryClass,
        rootSequenceId: seq.sequenceId,
        totalGenerations: 1,
        totalMutations: 0,
        adaptationSpeed: "STATIC",
        nodes: [],
        currentSequenceId: seq.sequenceId,
        evolutionRate: 0,
      };
      this.lineages.set(seq.adversaryId, tree);
    }

    const node: LineageNode = {
      sequenceId: seq.sequenceId,
      adversaryId: seq.adversaryId,
      generation: seq.generation,
      observedAt: seq.observedAt,
      mutationCount: seq.mutations.length,
      dominantGenes: seq.genes.slice(0, 3).map(g => g.geneName),
      parentId: seq.parentSequenceId,
      childIds: [],
    };

    // Update parent's childIds
    if (seq.parentSequenceId) {
      const parent = tree.nodes.find(n => n.sequenceId === seq.parentSequenceId);
      if (parent) parent.childIds.push(seq.sequenceId);
    }

    tree.nodes.push(node);
    tree.totalGenerations = seq.generation;
    tree.totalMutations += seq.mutations.length;
    tree.currentSequenceId = seq.sequenceId;

    // Calculate evolution rate (mutations per day)
    if (tree.nodes.length >= 2) {
      const first = new Date(tree.nodes[0].observedAt).getTime();
      const last = new Date(seq.observedAt).getTime();
      const days = (last - first) / 86400000;
      tree.evolutionRate = days > 0 ? parseFloat((tree.totalMutations / days).toFixed(2)) : 0;

      if (tree.evolutionRate > 5) tree.adaptationSpeed = "FAST";
      else if (tree.evolutionRate > 1) tree.adaptationSpeed = "MEDIUM";
      else if (tree.evolutionRate > 0) tree.adaptationSpeed = "SLOW";
      else tree.adaptationSpeed = "STATIC";
    }
  }

  /* ── Gene Management ───────────────────────────────────────────── */

  addGene(gene: Gene): void {
    this.genes.set(gene.geneId, gene);
    console.log(`[DNA] Added gene: ${gene.name} (${gene.nucleotides.length} nucleotides)`);
  }

  getGene(geneId: string): Gene | undefined {
    return this.genes.get(geneId);
  }

  getAllGenes(): Gene[] {
    return Array.from(this.genes.values());
  }

  getGenomeLibrary(): GenomeLibrary {
    const byClass: Record<string, string[]> = {};
    const bySeverity: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    for (const [, gene] of this.genes) {
      bySeverity[gene.severity] = (bySeverity[gene.severity] || 0) + 1;
      for (const cls of gene.associatedClasses) {
        if (!byClass[cls]) byClass[cls] = [];
        byClass[cls].push(gene.geneId);
      }
    }

    return {
      totalGenes: this.genes.size,
      byClass: byClass as Record<AdversaryClass, string[]>,
      bySeverity,
      lastUpdatedAt: new Date().toISOString(),
    };
  }

  /* ── Queries ───────────────────────────────────────────────────── */

  getSequence(id: string): DnaSequence | undefined {
    return this.sequences.get(id);
  }

  getSequencesForAdversary(adversaryId: string): DnaSequence[] {
    return Array.from(this.sequences.values())
      .filter(s => s.adversaryId === adversaryId)
      .sort((a, b) => a.generation - b.generation);
  }

  getLineage(adversaryId: string): LineageTree | undefined {
    return this.lineages.get(adversaryId);
  }

  getAlignment(id: string): AlignmentResult | undefined {
    return this.alignments.get(id);
  }

  getLatestSequence(adversaryId: string): DnaSequence | null {
    const seqs = this.getSequencesForAdversary(adversaryId);
    return seqs.length > 0 ? seqs[seqs.length - 1] : null;
  }

  /* ── State ─────────────────────────────────────────────────────── */

  getState(): DnaServiceState {
    const sequencesByClass: Record<string, number> = {};
    let totalMutations = 0;
    let totalEvolutionRate = 0;

    for (const [, seq] of this.sequences) {
      const cls = seq.adversaryClass;
      sequencesByClass[cls] = (sequencesByClass[cls] || 0) + 1;
      totalMutations += seq.mutations.length;
    }

    for (const [, tree] of this.lineages) {
      totalEvolutionRate += tree.evolutionRate;
    }

    const lastSeq = Array.from(this.sequences.values()).pop();
    const lastAlign = Array.from(this.alignments.values()).pop();

    return {
      totalSequences: this.sequences.size,
      totalGenes: this.genes.size,
      totalAlignments: this.alignments.size,
      totalMutationsDetected: totalMutations,
      sequencesByClass: sequencesByClass as Record<AdversaryClass, number>,
      activeLineages: this.lineages.size,
      avgEvolutionRate: this.lineages.size > 0 ? parseFloat((totalEvolutionRate / this.lineages.size).toFixed(2)) : 0,
      lastSequencedAt: lastSeq?.observedAt || null,
      lastAlignmentAt: lastAlign ? new Date().toISOString() : null,
      uptime: Date.now() - this.startedAt,
    };
  }

  private calculateConfidence(observationCount: number, geneCount: number): number {
    // More observations + more genes matched = higher confidence
    const obsFactor = Math.min(1, observationCount / 20);
    const geneFactor = Math.min(1, geneCount / 3);
    return parseFloat(((obsFactor * 0.6 + geneFactor * 0.4)).toFixed(3));
  }

  private enforceLimit(): void {
    if (this.sequences.size > this.maxSequences) {
      const oldest = this.sequences.keys().next().value!;
      this.sequences.delete(oldest);
    }
  }
}
