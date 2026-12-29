import { Link } from "react-router-dom";
import GateResource from "./GateResource";

const SUBJECTS = [
  {
    code: "GA", name: "General Aptitude", marks: "15 marks · common to all papers", topics: [
      "Verbal aptitude: English grammar, vocabulary, reading comprehension, and narrative sequencing.",
      "Quantitative aptitude: Data interpretation, numerical computation and estimation, ratios, percentages, powers, logarithms, permutations and combinations, series, mensuration, geometry, statistics, and probability.",
      "Analytical aptitude: Deduction, induction, analogy, numerical relations, and reasoning.",
      "Spatial aptitude: Shape transformations, paper folding and cutting, and 2D/3D patterns.",
    ],
  },
  {
    code: "01", name: "Engineering Mathematics", topics: [
      "Discrete mathematics: Propositional and first-order logic; sets, relations, functions, partial orders, and lattices; monoids and groups; graph connectivity, matching, and colouring; counting, recurrence relations, and generating functions.",
      "Linear algebra: Matrices, determinants, systems of linear equations, eigenvalues and eigenvectors, and LU decomposition.",
      "Calculus: Limits, continuity and differentiability, maxima and minima, mean value theorem, and integration.",
      "Probability and statistics: Random variables; uniform, normal, exponential, Poisson, and binomial distributions; mean, median, mode, standard deviation, conditional probability, and Bayes’ theorem.",
    ],
  },
  { code: "02", name: "Digital Logic", topics: ["Boolean algebra and minimization using algebraic techniques, Karnaugh maps, and the tabular method.", "Design of combinational and sequential circuits.", "Number representation and arithmetic, including fixed-point and floating-point."] },
  { code: "03", name: "Computer Organization and Architecture", topics: ["Instruction sets and addressing modes.", "Arithmetic and logic unit (ALU) design; hardwired and microprogrammed control unit design.", "Memory interfacing and hierarchy, performance, and cache memory mapping.", "I/O interfaces, interrupts, and DMA; instruction pipelining and pipeline hazards."] },
  { code: "04", name: "Programming and Data Structures", topics: ["Programming in C and recursion.", "Arrays, stacks, queues, and linked lists.", "Trees, binary search trees, and binary heaps.", "Graphs."] },
  { code: "05", name: "Algorithms", topics: ["Searching, sorting, hashing, and asymptotic worst-case time and space complexity.", "Greedy algorithms, dynamic programming, and divide-and-conquer.", "Graph traversals, minimum spanning trees, and shortest paths."] },
  { code: "06", name: "Theory of Computation", topics: ["Regular expressions and finite automata.", "Context-free grammars and push-down automata.", "Regular and context-free languages; pumping lemma.", "Turing machines and undecidability."] },
  { code: "07", name: "Compiler Design", topics: ["Lexical analysis, parsing, and syntax-directed translation.", "Runtime environments and intermediate code generation.", "Local optimization and data-flow analyses: constant propagation, liveness analysis, and common subexpression elimination."] },
  { code: "08", name: "Operating Systems", topics: ["System calls, processes, threads, and inter-process communication.", "Concurrency, synchronization, and deadlocks.", "CPU and I/O scheduling.", "Memory management, virtual memory, and file systems."] },
  { code: "09", name: "Databases", topics: ["ER model; relational model, relational algebra, tuple calculus, and SQL.", "Integrity constraints and normal forms.", "File organization and indexing, including B and B+ trees.", "Transactions and concurrency control."] },
  { code: "10", name: "Computer Networks", topics: ["Layering principles; circuit, packet, and virtual-circuit switching; performance metrics.", "Data-link layer: Error detection, medium access control, and Ethernet.", "Distance-vector and link-state routing.", "IPv4 fragmentation, CIDR notation, and network address translation.", "TCP flow and congestion control, socket API, DNS, and HTTP."] },
];

export default function Gate() {
  return (
    <div className="gate-page">
      <Link to="/" className="gate-back">← Back to Home</Link>
      <section className="gate-hero">
        <span className="gate-eyebrow">GATE 2027 · COMPUTER SCIENCE</span>
        <h1>GATE CSE 2027 <span className="grad">syllabus &amp; resources</span></h1>
        <p>A clear, subject-wise view of the GATE CS syllabus. Open any subject to explore its topics and map out what to study next.</p>
        <div className="gate-stats">
          <div><strong>10</strong><span>CS subjects</span></div>
          <div><strong>+ GA</strong><span>Common aptitude</span></div>
          <div><strong>2027</strong><span>Official syllabus</span></div>
        </div>
      </section>

      <section className="gate-syllabus" aria-labelledby="syllabus-title">
        <div className="section-head">
          <div>
            <span className="gate-eyebrow">KNOW WHAT TO PREPARE</span>
            <h2 className="section-title" id="syllabus-title">GATE CS <span className="grad">syllabus</span></h2>
            <p className="muted">Select a subject to see its topic breakdown.</p>
          </div>
          <span className="gate-official-tag">Official 2027 syllabus</span>
        </div>

        <details className="gate-subject gate-syllabus-toggle">
          <summary>
            <span className="gate-subject-code">ALL</span>
            <span className="gate-subject-name">See full syllabus<small>10 CS subjects + General Aptitude</small></span>
            <span className="gate-chevron" aria-hidden="true">⌄</span>
          </summary>

          <div className="gate-subject-list">
            {SUBJECTS.map((subject) => (
              <details className="gate-subject" key={subject.code}>
                <summary>
                  <span className="gate-subject-code">{subject.code}</span>
                  <span className="gate-subject-name">{subject.name}<small>{subject.marks || `${subject.topics.length} topic groups`}</small></span>
                  <span className="gate-chevron" aria-hidden="true">⌄</span>
                </summary>
                <ul className="gate-topic-list">
                  {subject.topics.map((topic) => <li key={topic}>{topic}</li>)}
                </ul>
              </details>
            ))}
          </div>
        </details>
        <GateResource />


        <p className="gate-source">Syllabus source: <a href="https://gate2027.iitm.ac.in/exam_papers_and_syllabus" target="_blank" rel="noreferrer">Official GATE 2027 website, IIT Madras ↗</a>. General Aptitude is common to all papers (15 marks).</p>
      </section>
    </div>
  );
}
