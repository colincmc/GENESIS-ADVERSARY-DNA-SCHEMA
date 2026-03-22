/* ── GENESIS-ADVERSARY-DNA-SCHEMA — Types ────────────────────────── */
/* Parabricks-style adversary DNA sequencing.                         */
/* Maps adversary behaviour to "genetic sequences" for alignment,     */
/* mutation tracking, and lineage analysis via GPU pattern matching.   */

/* ── Adversary Classes (mirror Whiteboard — never diverge) ───────── */

export type AdversaryClass =
  | "APEX_PREDATOR"    // Jane Street, Citadel, Jump — co-located, sub-microsecond
  | "MEV_BOT"          // Flashbots searchers, sandwich bots — mempool monitoring
  | "RETAIL_SWARM"     // Copy-trade bots, signal followers — predictable
  | "EXCHANGE_ITSELF"  // Internal market makers — information advantage
  | "REGULATORY";      // SEC, FCA surveillance — pattern detection

export type AdversaryAdaptationSpeed = "FAST" | "MEDIUM" | "SLOW" | "STATIC";

/* ── DNA Nucleotides (Behaviour Alphabet) ────────────────────────── */
/* Each nucleotide encodes one atomic adversary behaviour.             */
/* A sequence of nucleotides = a "gene" = a recognisable strategy.    */
/* Inspired by ACGT but domain-specific to trading adversaries.       */

export type Nucleotide =
  // ── Timing behaviours ──
  | "T_FAST"       // Sub-millisecond response (co-located)
  | "T_MEDIUM"     // 1-100ms response (cloud-hosted bot)
  | "T_SLOW"       // 100ms-1s response (retail/manual)
  | "T_STALKING"   // Waits for specific trigger before acting
  | "T_PERIODIC"   // Acts on fixed schedule (every N seconds/minutes)
  // ── Positioning behaviours ──
  | "P_FRONT"      // Front-runs target transaction
  | "P_BACK"       // Back-runs target transaction
  | "P_SANDWICH"   // Surrounds target (front + back)
  | "P_SHADOW"     // Mirrors target's position direction
  | "P_COUNTER"    // Takes opposite position to target
  // ── Volume behaviours ──
  | "V_WHALE"      // Single large order (>$10K)
  | "V_SWARM"      // Many small orders (dust attacks)
  | "V_LADDER"     // Graduated order sizes
  | "V_ICEBERG"    // Hidden size — visible tip only
  | "V_EMPTY"      // Spoofing — orders pulled before fill
  // ── Intelligence behaviours ──
  | "I_MEMPOOL"    // Monitors pending transactions
  | "I_ORDERBOOK"  // Reads order book depth changes
  | "I_ONCHAIN"    // Analyses on-chain state
  | "I_OFFCHAIN"   // Uses external data feeds
  | "I_SOCIAL"     // Social media / signal group monitoring
  // ── Evasion behaviours ──
  | "E_ROTATE"     // Rotates addresses/wallets
  | "E_FRAGMENT"   // Splits activity across venues
  | "E_DELAY"      // Adds random delays to mask pattern
  | "E_PROXY"      // Uses intermediary contracts/addresses
  | "E_MORPH"      // Changes strategy mid-execution
  // ── Aggression behaviours ──
  | "A_PASSIVE"    // Only reacts to opportunities
  | "A_ACTIVE"     // Creates opportunities (manipulation)
  | "A_PREDATORY"  // Specifically targets other bots
  | "A_DEFENSIVE"  // Protects own positions
  | "A_KAMIKAZE";  // Loss-tolerant disruption

/* ── Gene (Recognisable Strategy Pattern) ────────────────────────── */

export interface Gene {
  geneId: string;
  name: string;                    // Human-readable: "Sandwich Attack", "Shadow Trading"
  nucleotides: Nucleotide[];       // Ordered sequence that defines this strategy
  minLength: number;               // Minimum nucleotides to match (fuzzy matching)
  description: string;
  severity: 1 | 2 | 3 | 4 | 5;   // 1=benign, 5=critical threat
  associatedClasses: AdversaryClass[];
  countermeasures: string[];       // Known defences
}

/* ── DNA Sequence (Full Adversary Behaviour Profile) ─────────────── */

export interface DnaSequence {
  sequenceId: string;
  adversaryId: string;             // Links to Whiteboard AdversaryProfile
  adversaryClass: AdversaryClass;
  nucleotides: Nucleotide[];       // Raw observed behaviour sequence
  genes: GeneMatch[];              // Identified strategy patterns within sequence
  mutations: Mutation[];           // Changes from previous observations
  generation: number;              // Mutation generation count
  parentSequenceId: string | null; // Previous version of this adversary's DNA
  observedAt: string;
  exchange: string;
  pair: string;
  confidence: number;              // 0-1, how confident we are in this sequence
  raw: BehaviourObservation[];     // The raw events that produced this sequence
}

/* ── Gene Match (found gene within a sequence) ───────────────────── */

export interface GeneMatch {
  geneId: string;
  geneName: string;
  startIndex: number;              // Position in nucleotide sequence
  endIndex: number;
  matchScore: number;              // 0-1, alignment quality (1 = exact)
  nucleotidesMatched: Nucleotide[];
}

/* ── Mutation (Change Between Generations) ───────────────────────── */

export type MutationType =
  | "SUBSTITUTION"   // Swapped one nucleotide for another
  | "INSERTION"      // Added new behaviour
  | "DELETION"       // Removed a behaviour
  | "INVERSION"      // Reversed order of behaviours
  | "DUPLICATION"    // Repeated a gene
  | "TRANSPOSITION"; // Moved a gene to different position

export interface Mutation {
  mutationId: string;
  type: MutationType;
  position: number;                // Index in nucleotide sequence
  oldNucleotides: Nucleotide[];    // What was there before
  newNucleotides: Nucleotide[];    // What replaced it
  detectedAt: string;
  significance: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  description: string;             // "Switched from front-run to sandwich"
}

/* ── Behaviour Observation (Raw Event → Nucleotide) ──────────────── */

export interface BehaviourObservation {
  observationId: string;
  timestamp: string;
  exchange: string;
  pair: string;
  eventType: string;               // GTC event type that triggered this
  timingMs: number;                // Response time relative to trigger
  volumeUsd: number;
  direction: "BUY" | "SELL" | "CANCEL";
  metadata: Record<string, string | number>;
}

/* ── Alignment Result (Parabricks-style sequence alignment) ──────── */
/* Compare two sequences to find similarity — like BLAST for DNA.     */

export interface AlignmentResult {
  alignmentId: string;
  sequenceA: string;               // sequenceId A
  sequenceB: string;               // sequenceId B
  score: number;                   // 0-1, overall alignment quality
  identityPercent: number;         // % of nucleotides that match exactly
  gapCount: number;                // Insertions/deletions between sequences
  alignedLength: number;
  matchRegions: AlignmentRegion[];
  verdict: "SAME_ADVERSARY" | "RELATED" | "SIMILAR_STRATEGY" | "UNRELATED";
}

export interface AlignmentRegion {
  startA: number;
  endA: number;
  startB: number;
  endB: number;
  score: number;
  matchedGene: string | null;      // If this region maps to a known gene
}

/* ── Lineage Tree (Adversary Evolution Tracking) ─────────────────── */

export interface LineageNode {
  sequenceId: string;
  adversaryId: string;
  generation: number;
  observedAt: string;
  mutationCount: number;
  dominantGenes: string[];         // Gene names most active in this generation
  parentId: string | null;
  childIds: string[];
}

export interface LineageTree {
  adversaryId: string;
  adversaryClass: AdversaryClass;
  rootSequenceId: string;
  totalGenerations: number;
  totalMutations: number;
  adaptationSpeed: AdversaryAdaptationSpeed;
  nodes: LineageNode[];
  currentSequenceId: string;
  evolutionRate: number;           // Mutations per day
}

/* ── Genome Library (Known Gene Catalogue) ───────────────────────── */

export interface GenomeLibrary {
  totalGenes: number;
  byClass: Record<AdversaryClass, string[]>; // geneIds per class
  bySeverity: Record<number, number>;        // count per severity level
  lastUpdatedAt: string;
}

/* ── Service State ───────────────────────────────────────────────── */

export interface DnaServiceState {
  totalSequences: number;
  totalGenes: number;
  totalAlignments: number;
  totalMutationsDetected: number;
  sequencesByClass: Record<AdversaryClass, number>;
  activeLineages: number;
  avgEvolutionRate: number;        // Mutations per day across all adversaries
  lastSequencedAt: string | null;
  lastAlignmentAt: string | null;
  uptime: number;
}
