// OpenShelf structured catalog, topic metadata, course syllabi, roadmaps & quiz bank

export const REPO = "https://github.com/786Lala/OpenShelf";

export const LEVELS = [
  ["jh", "Junior high"],
  ["hs", "High school"],
  ["ug", "Undergraduate"],
  ["ms", "Master’s"],
  ["phd", "PhD"],
];

export const TOPICS = [
  ["math", "Mathematics", "📐", "em-math"],
  ["physics", "Physics", "⚛️", "em-physics"],
  ["chem", "Chemistry", "🧪", "em-chem"],
  ["tech", "Tech & programming", "💻", "em-tech"],
  ["mind", "Body & mind", "🧠", "em-mind"],
  ["money", "Money & business", "📈", "em-money"],
  ["world", "World & society", "🌍", "em-world"],
  ["media", "Media & digital literacy", "📡", "em-media"],
];

export function hashUrl(url) {
  let h = 0;
  for (let i = 0; i < url.length; i++) {
    h = (h * 31 + url.charCodeAt(i)) | 0;
  }
  return (h >>> 0).toString(36);
}

// [name, url, topic, levels, description]
const RAW_RESOURCES = [
  ["Khan Academy", "https://www.khanacademy.org", "math", "jh,hs", "Free lessons and practice from basic maths to calculus."],
  ["MathMania", "https://github.com/Garvitjoshi1/MathMania", "math", "jh,hs", "Interactive visual maths lab, from fractions to integrals."],
  ["Linux Foundation", "https://training.linuxfoundation.org/training/developing-secure-software-lfd121/", "tech", "ug", "Get hands on with the best OS(Linux)"],
  ["Natural Number Game", "https://github.com/leanprover-community/nng4", "math", "hs,ug", "Learn formal proofs by playing a browser puzzle game."],
  ["Calculus with Python (freeCodeCamp)", "https://www.freecodecamp.org/news/learn-college-calculus-and-implement-with-python/", "math", "ug", "College calculus explained and coded in Python."],
  ["MIT OpenCourseWare", "https://ocw.mit.edu", "math", "ug,ms", "Real MIT course notes, problem sets and lectures."],
  ["Mathlib4 (Lean 4)", "https://github.com/leanprover-community/mathlib4", "math", "ms,phd", "The community library for formal mathematics."],
  ["PhysicsHub", "https://physicshub.github.io/", "physics", "jh,hs", "Free, no-login simulations of forces, energy and motion."],
  ["myPhysicsLab", "https://github.com/myphysicslab/myphysicslab", "physics", "hs,ug", "About 50 real-time physics simulations with the maths explained."],
  ["NASA Open Science Training", "https://science.nasa.gov/open-science/training/", "physics", "ug,ms", "Free training on open science and working with NASA data."],
  ["QuTiP Tutorials", "https://github.com/qutip/qutip-tutorials", "physics", "ms,phd", "Python tutorials for simulating quantum systems."],
  ["Robotics Coursework", "https://github.com/mithi/robotics-coursework", "physics", "ug,ms", "A collected path through robotics and kinematics courses."],
  ["MolView 3D Tutorial", "https://oercommons.org/courseware/lesson/80685", "chem", "jh,hs", "Draw a molecule in 2D and see it in 3D."],
  ["Molecule Visualiser", "https://atoms-molecule-visualiser.streamlit.app/", "chem", "hs,ug", "Turn SMILES text into 2D and 3D molecule models."],
  ["LibreTexts Chemistry", "https://libretexts.org", "chem", "hs,ug", "Free online chemistry textbooks, including OpenStax."],
  ["Otterbein Symmetry", "https://symotter.org/", "chem", "ug,ms", "Interactive point groups, 120+ molecules and crystal structures."],
  ["Awesome Python Chemistry", "https://github.com/lmmentel/awesome-python-chemistry", "chem", "ms,phd", "Curated tools for computational chemistry in Python."],
  ["Algorithm Visualizer", "https://algorithm-visualizer.org", "tech", "hs,ug", "Watch algorithms run step by step next to the code."],
  ["Byte-Sized Algorithms", "https://byte-sized-algorithms.vercel.app/#/big-o/1", "tech", "hs,ug", "Short lessons on Big O and core algorithms."],
  ["NandGame", "https://nandgame.com", "tech", "jh,hs", "Build a computer from scratch, starting with one switch."],
  ["CS50", "https://cs50.harvard.edu/x", "tech", "hs,ug", "Harvard’s intro to computer science, free online."],
  ["freeCodeCamp", "https://www.freecodecamp.org", "tech", "hs,ug", "Free web development, Python and data projects."],
  ["Elements of AI", "https://course.elementsofai.com/", "tech", "hs,ug", "A friendly, non-technical introduction to AI."],
  ["Project-Based Learning", "https://github.com/practical-tutorials/project-based-learning", "tech", "ug", "Programming tutorials where you build real projects."],
  ["Python Code Tutorials", "https://github.com/x4nth055/pythoncode-tutorials", "tech", "ug", "Hundreds of practical Python tutorials with code."],
  ["Python Interview Questions", "https://github.com/yakimka/python_interview_questions/blob/master/questions.md", "tech", "ug", "Common Python interview questions to practise."],
  ["Nand2Tetris", "https://www.nand2tetris.org/demos", "tech", "ug,ms", "Build a working computer from logic gates to software."],
  ["End-to-End Machine Learning (freeCodeCamp)", "https://www.freecodecamp.org/news/end-to-end-machine-learning-course-project/", "tech", "ug,ms", "A full machine learning project from data to deployment."],
  ["Information Security (freeCodeCamp)", "https://www.freecodecamp.org/learn/information-security/", "tech", "ug", "Hands-on certification path in information security."],
  ["Introduction to Cybersecurity (Cisco)", "https://www.netacad.com/courses/introduction-to-cybersecurity?courseLang=en-US", "tech", "hs,ug", "Beginner cybersecurity course from Cisco Networking Academy."],
  ["Cybersecurity (ADBI e-learning)", "https://elearning-adbi.org/courses/cybersecurity/", "tech", "ug", "Online cybersecurity course from ADBI."],
  ["Google Cloud Skills Boost Path", "https://www.skills.google/paths/118", "tech", "ug", "Guided learning path with labs. Some content may need an account."],
  ["Huawei Talent Learning", "https://e.huawei.com/en/talent/learning/#/home", "tech", "ug", "Free courses on networking, cloud and ICT."],
  ["PsyToolkit Stroop Task", "https://www.psytoolkit.org/library/experiment_stroop_en.html", "mind", "jh,hs", "Run a classic psychology experiment in your browser."],
  ["NHS Every Mind Matters", "https://www.nhs.uk/every-mind-matters/", "mind", "jh,hs,ug", "Trusted tips for looking after your mental health."],
  ["NHS Live Well: Exercise", "https://www.nhs.uk/live-well/exercise/", "mind", "jh,hs,ug", "Beginner fitness guides for every age."],
  ["Scarleteen", "https://www.scarleteen.com", "mind", "hs,ug", "Inclusive sex and relationships education."],
  ["Awesome Neuropsychology", "https://github.com/pomodoren/awesome-neuropsychology", "mind", "ug,ms,phd", "Experiment builders, brain datasets and analysis tools."],
  ["Khan Academy: Economics & Finance", "https://www.khanacademy.org/economics-finance-domain", "money", "jh,hs", "Money, banking and economics from the basics."],
  ["CORE Econ", "https://www.core-econ.org", "money", "hs,ug", "Modern open-access economics textbooks."],
  ["Y Combinator Startup School", "https://www.startupschool.org", "money", "ug", "Free course for people starting a company."],
  ["FRED Economic Data", "https://fred.stlouisfed.org", "money", "ug,ms", "Interest rates, inflation and GDP data from the US Fed."],
  ["QuantEcon", "https://quantecon.org", "money", "ms,phd", "Computational economics in Python and Julia."],
  ["Our World in Data", "https://ourworldindata.org", "world", "hs,ug", "Charts on poverty, health, energy and education."],
  ["CFR Backgrounders", "https://www.cfr.org/backgrounders", "world", "hs,ug", "Short explainers on geopolitics and conflicts."],
  ["ACLED on HDX", "https://data.humdata.org/organization/activity/acled", "world", "ug,ms,phd", "Real-time armed conflict event data."],
  ["Bad News Game", "https://www.getbadnews.com", "media", "jh,hs", "A 20-minute game that teaches how fake news is made."],
  ["News Literacy Project", "https://newslit.org", "media", "jh,hs", "Free tools to spot misinformation."],
  ["EFF Surveillance Self-Defense", "https://ssd.eff.org", "media", "hs,ug", "Practical guides to staying private online."],
  ["Awesome Privacy", "https://awesome-privacy.xyz", "media", "hs,ug,ms", "A searchable list of privacy-respecting tools."],
];

// Structured curriculum metadata for all 50 courses (keyed by exact resource name)
export const COURSE_SYLLABI = {
  "Khan Academy": {
    modules: ["Arithmetic & Fractions", "Linear Equations & Algebra", "Geometry & Trigonometry", "Precalculus & Functions", "Differential & Integral Calculus", "Probability & Statistics"],
    concepts: ["fractions", "slope", "quadratic formula", "Pythagorean theorem", "limits", "derivatives", "integrals", "standard deviation"],
    tracks: ["math", "data", "ai", "physics"],
  },
  "MathMania": {
    modules: ["Fractions & Ratios", "Graphing Functions", "Trigonometric Waves", "Derivatives Visually", "Riemann Sums & Integrals"],
    concepts: ["visual fractions", "function transformations", "sine wave", "tangent line", "area under a curve"],
    tracks: ["math"],
  },
  "Linux Foundation": {
    modules: ["Linux Fundamentals & Shell", "Secure Software Design", "Input Validation & Memory Safety", "Dependency & Supply Chain Security", "Threat Modeling & Hardening"],
    concepts: ["least privilege", "input sanitization", "buffer overflow", "SBOM", "threat modeling", "file permissions"],
    tracks: ["cybersecurity", "backend", "cloud"],
  },
  "Natural Number Game": {
    modules: ["Peano Axioms", "Addition & Induction", "Multiplication Proofs", "Power World", "Inequalities & Lean Tactics"],
    concepts: ["mathematical induction", "Peano successor", "rw tactic", "commutativity", "associativity", "formal proof"],
    tracks: ["math", "cs-theory"],
  },
  "Calculus with Python (freeCodeCamp)": {
    modules: ["Limits & Continuity in SymPy", "Derivatives & Rate of Change", "Chain Rule & Optimization", "Integrals & Numerical Area", "Differential Equations with NumPy"],
    concepts: ["SymPy", "numerical differentiation", "gradient", "chain rule", "definite integral", "optimization"],
    tracks: ["math", "ai", "data"],
  },
  "MIT OpenCourseWare": {
    modules: ["Single & Multivariable Calculus", "Linear Algebra (18.06)", "Differential Equations", "Probability & Random Variables", "Real Analysis & Discrete Math"],
    concepts: ["eigenvalues", "matrix multiplication", "vector spaces", "partial derivatives", "Bayes theorem", "Laplace transform"],
    tracks: ["math", "ai", "physics", "data"],
  },
  "Mathlib4 (Lean 4)": {
    modules: ["Dependent Type Theory", "Algebraic Hierarchies", "Topology & Filters", "Measure Theory", "Formalizing Research Theorems"],
    concepts: ["typeclass inference", "Lean 4 tactics", "rings and fields", "filters", "Curry-Howard correspondence"],
    tracks: ["math", "research"],
  },
  "PhysicsHub": {
    modules: ["Kinematics & Velocity", "Newton’s Laws & Forces", "Work, Energy & Power", "Momentum & Collisions", "Waves & Pendulums"],
    concepts: ["acceleration", "F=ma", "kinetic energy", "potential energy", "conservation of momentum", "friction"],
    tracks: ["physics"],
  },
  "myPhysicsLab": {
    modules: ["Spring-Mass Oscillators", "Double Pendulum & Chaos", "Rigid Body Collisions", "Differential Equations of Motion", "Runge-Kutta Numerical Integration"],
    concepts: ["Hooke's law", "simple harmonic motion", "chaotic systems", "torque", "Runge-Kutta", "damping"],
    tracks: ["physics", "math"],
  },
  "NASA Open Science Training": {
    modules: ["Ethos of Open Science", "Open Tools & Reproducibility", "Open Data & FAIR Principles", "Open Code & Version Control", "Open Results & Publishing"],
    concepts: ["FAIR data", "reproducibility", "open licensing", "peer review", "metadata standards"],
    tracks: ["physics", "data", "research"],
  },
  "QuTiP Tutorials": {
    modules: ["Qubits & Bloch Sphere", "Quantum Operators & Hamiltonians", "Lindblad Master Equation", "Quantum Entanglement", "Cavity QED Simulations"],
    concepts: ["superposition", "density matrix", "Hamiltonian", "decoherence", "Pauli matrices", "Bell states"],
    tracks: ["physics", "research"],
  },
  "Robotics Coursework": {
    modules: ["Forward & Inverse Kinematics", "Coordinate Transforms & Matrices", "PID Control Loops", "SLAM & Localization", "Motion Planning (A*, RRT)"],
    concepts: ["DH parameters", "Jacobian", "PID controller", "Kalman filter", "SLAM", "path planning"],
    tracks: ["physics", "ai", "tech"],
  },
  "MolView 3D Tutorial": {
    modules: ["2D Skeletal Formulas", "Valence Electrons & Bonding", "VSEPR 3D Molecular Geometry", "Functional Groups", "Electrostatic Surface Maps"],
    concepts: ["covalent bonds", "tetrahedral geometry", "VSEPR theory", "isomers", "polarity"],
    tracks: ["chem"],
  },
  "Molecule Visualiser": {
    modules: ["SMILES String Notation", "Aromatic Rings & Branches", "Stereochemistry Markers", "3D Conformers", "Cheminformatics Basics"],
    concepts: ["SMILES", "aromaticity", "chirality", "double bonds", "molecular formula"],
    tracks: ["chem", "tech"],
  },
  "LibreTexts Chemistry": {
    modules: ["Atomic Structure & Periodic Trends", "Stoichiometry & Moles", "Thermodynamics & Enthalpy", "Chemical Equilibrium & Acids/Bases", "Organic Reactions & Kinetics"],
    concepts: ["Avogadro's number", "electronegativity", "pH scale", "Le Chatelier's principle", "activation energy", "Gibbs free energy"],
    tracks: ["chem"],
  },
  "Otterbein Symmetry": {
    modules: ["Symmetry Operations (C_n, sigma, i)", "Point Group Flowcharts", "Character Tables", "Vibrational Modes", "Crystal Space Groups"],
    concepts: ["inversion center", "improper rotation", "point groups", "chirality and symmetry", "mirror planes"],
    tracks: ["chem", "research"],
  },
  "Awesome Python Chemistry": {
    modules: ["RDKit Molecular Processing", "ASE Atomic Simulation", "Quantum Chemistry with PySCF", "Molecular Dynamics Analysis", "Chemical Data Pipelines"],
    concepts: ["RDKit", "molecular descriptors", "DFT", "force fields", "fingerprints"],
    tracks: ["chem", "data", "research"],
  },
  "Algorithm Visualizer": {
    modules: ["Sorting (Merge, Quick, Heap)", "Graph Search (BFS & DFS)", "Shortest Paths (Dijkstra)", "Dynamic Programming", "Backtracking & Trees"],
    concepts: ["quicksort", "merge sort", "BFS vs DFS", "Dijkstra's algorithm", "memoization", "binary search tree"],
    tracks: ["frontend", "backend", "cs", "interviews"],
  },
  "Byte-Sized Algorithms": {
    modules: ["Big O Time Complexity", "Space Complexity Tradeoffs", "Binary Search", "Recursion & Call Stacks", "Hash Tables & Arrays"],
    concepts: ["O(1)", "O(log n)", "O(n log n)", "O(n^2)", "amortized complexity", "hash collisions"],
    tracks: ["frontend", "backend", "cs", "interviews"],
  },
  "NandGame": {
    modules: ["Relays & Logic Gates (NAND/AND/OR/XOR)", "Binary Adders & ALU", "Latches, Flip-Flops & Memory", "Program Counter & CPU", "Machine Instructions"],
    concepts: ["NAND universality", "half adder", "multiplexer", "ALU", "RAM latch", "clock cycle"],
    tracks: ["cs", "backend"],
  },
  "CS50": {
    modules: ["Computational Thinking & Scratch", "C, Arrays & Pointers", "Algorithms & Memory Management", "Data Structures (Hash Tables & Tries)", "Python & SQL Databases", "HTML, CSS, JavaScript & Flask Web Apps"],
    concepts: ["binary search", "pointers", "malloc/free", "hash table", "SQL joins", "HTTP requests", "DOM manipulation"],
    tracks: ["frontend", "backend", "fullstack", "cs", "ai"],
  },
  "freeCodeCamp": {
    modules: ["Responsive Web Design (HTML5 & CSS3)", "Flexbox & CSS Grid Layouts", "JavaScript Algorithms & DOM", "Frontend Libraries (React & State)", "Backend APIs, Node.js & Databases", "Scientific Computing with Python"],
    concepts: ["semantic HTML", "CSS Flexbox", "CSS Grid", "JavaScript closures", "async/await", "React hooks", "REST APIs"],
    tracks: ["frontend", "backend", "fullstack", "data"],
  },
  "Elements of AI": {
    modules: ["What is AI & Autonomy", "Search & Problem Solving", "Probability & Bayes Rule", "Machine Learning (Supervised vs Unsupervised)", "Neural Networks & Societal Impact"],
    concepts: ["nearest neighbor", "Naive Bayes", "overfitting", "training vs test set", "neural layers", "AI bias"],
    tracks: ["ai", "data"],
  },
  "Project-Based Learning": {
    modules: ["Building Web Apps from Scratch", "CLI Tools & Automation", "Simple Game Loops", "REST APIs & Scrapers", "Database & System Clones"],
    concepts: ["project architecture", "state management", "API integration", "version control", "testing"],
    tracks: ["frontend", "backend", "fullstack"],
  },
  "Python Code Tutorials": {
    modules: ["Python Syntax & Data Structures", "File I/O & Automation", "Web Scraping & Requests", "Networking & Security Scripts", "Computer Vision & NLP Snippets"],
    concepts: ["list comprehensions", "dictionaries", "decorators", "requests library", "JSON parsing", "virtual environments"],
    tracks: ["backend", "ai", "data", "cybersecurity"],
  },
  "Python Interview Questions": {
    modules: ["Mutable vs Immutable Types", "Generators & Iterators", "GIL & Concurrency", "OOP, MRO & Dunder Methods", "Memory Management & Big O in Python"],
    concepts: ["GIL", "generators/yield", "deep vs shallow copy", "decorators", "list vs tuple", "context managers"],
    tracks: ["backend", "interviews", "data"],
  },
  "Nand2Tetris": {
    modules: ["Boolean Logic & Combinational Chips", "Sequential Logic & RAM", "Hack Machine Language & Assembler", "Virtual Machine Translator", "Jack Compiler & Mini OS"],
    concepts: ["Boolean algebra", "CPU architecture", "assembly language", "stack machine", "parsing & compilation"],
    tracks: ["cs", "backend"],
  },
  "End-to-End Machine Learning (freeCodeCamp)": {
    modules: ["Data Cleaning & Exploratory Analysis", "Feature Engineering & Pipelines", "Model Training & Cross-Validation", "Evaluation Metrics (F1, ROC-AUC, RMSE)", "Model Deployment & Monitoring"],
    concepts: ["train/val/test split", "data leakage", "cross-validation", "precision vs recall", "gradient boosting", "model serving"],
    tracks: ["ai", "data"],
  },
  "Information Security (freeCodeCamp)": {
    modules: ["HelmetJS & HTTP Security Headers", "BCrypt Password Hashing", "XSS & CSRF Prevention", "Python Port Scanners & Penetration Testing", "Secure Coding Audits"],
    concepts: ["XSS", "CSRF", "CSP headers", "bcrypt salting", "SQL injection", "TCP port scanning"],
    tracks: ["cybersecurity", "backend", "frontend"],
  },
  "Introduction to Cybersecurity (Cisco)": {
    modules: ["CIA Triad (Confidentiality, Integrity, Availability)", "Malware & Social Engineering", "Network Defense & Firewalls", "Authentication & Encryption Basics", "Cybersecurity Ethics & Careers"],
    concepts: ["CIA triad", "phishing", "ransomware", "multi-factor authentication", "symmetric vs asymmetric encryption", "firewall"],
    tracks: ["cybersecurity", "media"],
  },
  "Cybersecurity (ADBI e-learning)": {
    modules: ["Cyber Governance & Policy", "Critical Infrastructure Risk", "Incident Response Lifecycle", "Data Privacy Regulations", "National & Enterprise Resilience"],
    concepts: ["incident response", "risk assessment", "zero trust", "data governance", "business continuity"],
    tracks: ["cybersecurity", "world"],
  },
  "Google Cloud Skills Boost Path": {
    modules: ["Cloud Infrastructure & Compute", "IAM & Cloud Security", "Storage, BigQuery & Databases", "Containers & Kubernetes", "Serverless & CI/CD Pipelines"],
    concepts: ["IAM roles", "VPC networking", "object storage", "Docker containers", "serverless functions", "autoscaling"],
    tracks: ["cloud", "backend", "data"],
  },
  "Huawei Talent Learning": {
    modules: ["OSI Model & TCP/IP Networking", "Routing & Switching Fundamentals", "IPv4/IPv6 Subnetting", "Cloud Architecture", "5G & ICT Fundamentals"],
    concepts: ["OSI 7 layers", "TCP vs UDP", "subnet mask", "DNS", "DHCP", "VLAN"],
    tracks: ["cloud", "cybersecurity", "backend"],
  },
  "PsyToolkit Stroop Task": {
    modules: ["Selective Attention", "Cognitive Interference", "Reaction Time Measurement", "Congruent vs Incongruent Trials", "Experimental Controls"],
    concepts: ["Stroop effect", "automatic processing", "reaction time", "independent variable", "cognitive control"],
    tracks: ["mind"],
  },
  "NHS Every Mind Matters": {
    modules: ["Stress & Anxiety Management", "Sleep Hygiene", "Reframing Unhelpful Thoughts", "Building Daily Resilience", "Knowing When to Seek Support"],
    concepts: ["CBT reframing", "sleep routine", "box breathing", "stress triggers", "mindfulness"],
    tracks: ["mind"],
  },
  "NHS Live Well: Exercise": {
    modules: ["Aerobic Activity Guidelines", "Strength & Resistance Basics", "Warm-up & Injury Prevention", "Progressive Overload for Beginners", "Consistency & Habit Building"],
    concepts: ["150 minutes moderate activity", "strength training", "cardiovascular health", "recovery", "flexibility"],
    tracks: ["mind"],
  },
  "Scarleteen": {
    modules: ["Enthusiastic Consent & Boundaries", "Healthy Communication", "Anatomy & Reproduction Basics", "Safer Sex & Contraception", "Identity & Respect"],
    concepts: ["informed consent", "personal boundaries", "contraception", "STI prevention", "healthy relationships"],
    tracks: ["mind"],
  },
  "Awesome Neuropsychology": {
    modules: ["Cognitive Assessment Batteries", "EEG & fMRI Datasets", "Psychophysics Experiment Builders", "Statistical Analysis in Python/R", "Open Neuroscience Standards (BIDS)"],
    concepts: ["BIDS standard", "ERP/EEG", "fMRI BOLD signal", "executive function", "neuroimaging"],
    tracks: ["mind", "research", "data"],
  },
  "Khan Academy: Economics & Finance": {
    modules: ["Supply, Demand & Equilibrium", "Inflation & Interest Rates", "Personal Budgeting & Compound Interest", "GDP & Unemployment", "Monetary vs Fiscal Policy"],
    concepts: ["supply and demand", "opportunity cost", "compound interest", "inflation", "central banking", "GDP"],
    tracks: ["money"],
  },
  "CORE Econ": {
    modules: ["The Capitalist Revolution & Inequality", "Game Theory & Social Interactions", "Firms, Markets & Price Setting", "Labor Markets & Unemployment", "Macroeconomic Crises & Climate Economics"],
    concepts: ["Nash equilibrium", "Gini coefficient", "marginal cost", "externalities", "fiscal multiplier", "asymmetric information"],
    tracks: ["money", "world"],
  },
  "Y Combinator Startup School": {
    modules: ["Evaluating Startup Ideas", "Talking to Users", "Building an MVP Fast", "Launching & Growth Metrics", "Unit Economics & Fundraising Basics"],
    concepts: ["MVP", "product-market fit", "user interviews", "retention cohort", "burn rate", "CAC vs LTV"],
    tracks: ["money", "frontend"],
  },
  "FRED Economic Data": {
    modules: ["CPI & Inflation Series", "Federal Funds & Yield Curves", "GDP & Real vs Nominal Growth", "Labor Force Participation", "Reading Economic Time Series"],
    concepts: ["CPI", "yield curve", "real vs nominal GDP", "seasonal adjustment", "unemployment rate"],
    tracks: ["money", "data"],
  },
  "QuantEcon": {
    modules: ["Dynamic Programming & Bellman Equations", "Markov Chains in Economics", "Monte Carlo Simulation", "Time Series & Econometrics", "Scientific Python & Julia"],
    concepts: ["Bellman equation", "Markov chain", "stationary distribution", "Monte Carlo", "equilibrium modeling"],
    tracks: ["money", "math", "data", "research"],
  },
  "Our World in Data": {
    modules: ["Global Poverty & Literacy Trends", "Public Health & Life Expectancy", "Energy Transition & Emissions", "Reading Per-Capita & Log Charts", "Data Provenance & Uncertainty"],
    concepts: ["log scale", "per-capita adjustment", "purchasing power parity", "child mortality", "carbon intensity"],
    tracks: ["world", "data", "media"],
  },
  "CFR Backgrounders": {
    modules: ["International Treaties & Alliances", "Trade & Global Supply Chains", "Regional Conflicts & Diplomacy", "Climate & Energy Geopolitics", "Evaluating Foreign Policy Sources"],
    concepts: ["sanctions", "sovereignty", "multilateralism", "NATO/UN", "trade balance"],
    tracks: ["world"],
  },
  "ACLED on HDX": {
    modules: ["Conflict Event Taxonomies", "Geospatial Incident Coding", "Humanitarian Data Exchange (HDX)", "Source Triangulation & Bias", "Trend Analysis in Crisis Monitoring"],
    concepts: ["event coding", "reporting bias", "geospatial data", "HDX", "conflict intensity"],
    tracks: ["world", "data", "research"],
  },
  "Bad News Game": {
    modules: ["Impersonation & Fake Accounts", "Emotional Polarization Tactics", "Conspiracy Framing", "Discrediting Critics", "Trolling & Virality Mechanics"],
    concepts: ["prebunking", "emotional manipulation", "impersonation", "confirmation bias", "polarization"],
    tracks: ["media"],
  },
  "News Literacy Project": {
    modules: ["News vs Opinion vs Sponsored Content", "Lateral Reading & Source Verification", "Reverse Image & Video Checks", "Algorithmic Feeds & Echo Chambers", "Standards of Quality Journalism"],
    concepts: ["lateral reading", "primary source", "confirmation bias", "fact-checking", "sponsored content"],
    tracks: ["media", "world"],
  },
  "EFF Surveillance Self-Defense": {
    modules: ["Threat Modeling for Everyday Users", "Password Managers & 2FA", "End-to-End Encryption", "Browser Tracking & VPN Reality", "Device & Metadata Security"],
    concepts: ["end-to-end encryption", "threat model", "metadata", "2FA/TOTP", "password manager", "HTTPS"],
    tracks: ["media", "cybersecurity"],
  },
  "Awesome Privacy": {
    modules: ["Privacy-Respecting Browsers & Search", "Encrypted Messaging & Email", "Open-Source Operating Systems", "Tracker Blocking & DNS", "Evaluating Privacy Policies"],
    concepts: ["open source auditability", "DNS filtering", "zero-knowledge encryption", "fingerprinting", "FOSS"],
    tracks: ["media", "cybersecurity"],
  },
};

export const RESOURCES = RAW_RESOURCES.map((r) => {
  const syllabus = COURSE_SYLLABI[r[0]] || { modules: [], concepts: [], tracks: [r[2]] };
  return {
    id: hashUrl(r[1]),
    n: r[0],
    u: r[1],
    t: r[2],
    l: r[3].split(","),
    d: r[4],
    modules: syllabus.modules,
    concepts: syllabus.concepts,
    tracks: syllabus.tracks,
  };
});

export function getTopic(id) {
  return TOPICS.find((t) => t[0] === id) || TOPICS[0];
}

export function getLevelName(id) {
  const found = LEVELS.find((l) => l[0] === id);
  return found ? found[1] : id;
}

export function getTopicName(id) {
  const found = TOPICS.find((t) => t[0] === id);
  return found ? found[1] : id;
}

export function getResourceById(id) {
  return RESOURCES.find((r) => r.id === id) || null;
}

export function getResourceByName(name) {
  return RESOURCES.find((r) => r.n === name) || null;
}

// Curated scratch-to-advanced study roadmaps referencing actual OpenShelf resources
export const ROADMAPS = [
  {
    id: "frontend",
    title: "Frontend Web Development (From Scratch)",
    keywords: ["frontend", "front-end", "front end", "web dev", "web development", "html", "css", "javascript", "react", "website", "ui developer", "web design"],
    intro: "To become a frontend developer from scratch, start with HTML/CSS and JavaScript fundamentals, then build computer science intuition and real portfolio projects.",
    steps: [
      {
        phase: "Step 1 · Core HTML, CSS & JavaScript",
        courseName: "freeCodeCamp",
        why: "Start with **Responsive Web Design** (HTML5, Flexbox, CSS Grid) followed by **JavaScript Algorithms & Data Structures** and **Front End Development Libraries** (React). Build every certification project yourself.",
      },
      {
        phase: "Step 2 · Computer Science & Web Architecture",
        courseName: "CS50",
        why: "Gives you deep problem-solving fundamentals plus dedicated weeks on HTTP, HTML, CSS, JavaScript, and how browsers talk to servers.",
      },
      {
        phase: "Step 3 · Problem Solving & Big O Intuition",
        courseName: "Byte-Sized Algorithms",
        why: "Short visual lessons on Big O, arrays, hash maps, and core patterns you’ll use in frontend state management and technical interviews.",
      },
      {
        phase: "Step 4 · Visual Algorithm Practice",
        courseName: "Algorithm Visualizer",
        why: "Watch sorting, trees, and graph traversal step by step alongside real code so data structures click visually.",
      },
      {
        phase: "Step 5 · Build Portfolio Projects",
        courseName: "Project-Based Learning",
        why: "Pick 3–4 frontend JavaScript/React projects to build from scratch (e.g., weather app, Kanban board, API dashboard) and publish them on GitHub Pages.",
      },
      {
        phase: "Step 6 · Frontend Security Essentials",
        courseName: "Information Security (freeCodeCamp)",
        why: "Learn how to protect your web apps against XSS, CSRF, and insecure headers before deploying production sites.",
      },
    ],
    tip: "Tip: Aim to build a small webpage in week 1, an interactive JS app in week 4, and a React + API project by month 3. Open MDN Web Docs alongside freeCodeCamp whenever you need an HTML/CSS/JS reference.",
  },
  {
    id: "backend",
    title: "Backend & Full-Stack Engineering (From Scratch)",
    keywords: ["backend", "back-end", "back end", "fullstack", "full-stack", "full stack", "server", "api", "node", "python developer", "software engineer"],
    intro: "Backend engineering focuses on servers, databases, APIs, Linux, and system fundamentals. Here is a structured zero-to-job-ready path on OpenShelf:",
    steps: [
      {
        phase: "Step 1 · Computer Science & Programming Core",
        courseName: "CS50",
        why: "Learn C, memory, Python, SQL databases, and Flask web backends from the ground up.",
      },
      {
        phase: "Step 2 · Practical Python & Scripting",
        courseName: "Python Code Tutorials",
        why: "Practice writing real Python scripts for APIs, file handling, automation, and networking.",
      },
      {
        phase: "Step 3 · Backend APIs & Full-Stack Projects",
        courseName: "freeCodeCamp",
        why: "Complete the Back End Development and APIs track (Node.js, Express, MongoDB/SQL) and build working REST APIs.",
      },
      {
        phase: "Step 4 · Linux & Secure Software Practices",
        courseName: "Linux Foundation",
        why: "Get hands-on with Linux and secure software development—essential for deploying and hardening backend services.",
      },
      {
        phase: "Step 5 · Cloud, Networking & Real Builds",
        courseName: "Google Cloud Skills Boost Path",
        why: "Practice cloud infrastructure, IAM, databases, and containers, then build 2–3 end-to-end apps from Project-Based Learning.",
      },
      {
        phase: "Step 6 · Algorithms & Interview Readiness",
        courseName: "Python Interview Questions",
        why: "Review Python internals alongside Byte-Sized Algorithms to solidify data structures and runtime complexity.",
      },
    ],
    tip: "Tip: Pair every step with a small deployed API (auth + CRUD database + tests) so you practice debugging real server issues early.",
  },
  {
    id: "ai",
    title: "AI & Machine Learning (From Scratch)",
    keywords: ["ai", "artificial intelligence", "machine learning", "ml", "deep learning", "llm", "neural", "data science", "data scientist"],
    intro: "Learning AI/ML from scratch works best when you combine conceptual intuition, Python programming, core calculus/linear algebra, and a complete end-to-end project.",
    steps: [
      {
        phase: "Step 1 · Non-Technical AI Intuition",
        courseName: "Elements of AI",
        why: "Understand search, probability, supervised learning, and neural networks clearly before touching heavy math.",
      },
      {
        phase: "Step 2 · Python & Programming Foundations",
        courseName: "CS50",
        why: "Build solid coding habits in Python, data structures, and problem decomposition (supplement with Python Code Tutorials).",
      },
      {
        phase: "Step 3 · Math for Machine Learning",
        courseName: "Calculus with Python (freeCodeCamp)",
        why: "Learn derivatives, chain rule, and optimization coded in Python—then use MIT OpenCourseWare (18.06 Linear Algebra & Probability) for vectors and matrices.",
      },
      {
        phase: "Step 4 · Full End-to-End ML Project",
        courseName: "End-to-End Machine Learning (freeCodeCamp)",
        why: "Go through data cleaning, feature engineering, model training, evaluation metrics, and deploying a real ML system.",
      },
      {
        phase: "Step 5 · Cloud & Real Datasets",
        courseName: "Google Cloud Skills Boost Path",
        why: "Learn how ML workloads and data pipelines run in the cloud.",
      },
    ],
    tip: "Tip: Don’t get stuck in math theory forever—learn the derivative/matrix intuition, then immediately train a real model on a clean dataset.",
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity & Privacy (From Scratch)",
    keywords: ["cybersecurity", "cyber", "security", "hacking", "ethical hacking", "infosec", "pentest", "privacy", "network security"],
    intro: "To learn cybersecurity from zero, start with security fundamentals and networking, then learn Linux, programming, and hands-on defense.",
    steps: [
      {
        phase: "Step 1 · Core Security Concepts",
        courseName: "Introduction to Cybersecurity (Cisco)",
        why: "Learn the CIA triad, common threats, social engineering, encryption basics, and network defense with no prior experience.",
      },
      {
        phase: "Step 2 · Practical Digital Security & Threat Modeling",
        courseName: "EFF Surveillance Self-Defense",
        why: "Apply real-world threat modeling, encryption, 2FA, and metadata protection immediately.",
      },
      {
        phase: "Step 3 · Networking Foundations",
        courseName: "Huawei Talent Learning",
        why: "Understand TCP/IP, OSI layers, routing, DNS, and firewalls—you can’t defend a network without understanding how packets move.",
      },
      {
        phase: "Step 4 · Linux & Secure Software Engineering",
        courseName: "Linux Foundation",
        why: "Build fluency in Linux and learn how vulnerabilities happen in real software (and how to prevent them).",
      },
      {
        phase: "Step 5 · Hands-On InfoSec Certification Path",
        courseName: "Information Security (freeCodeCamp)",
        why: "Practice web security headers, password hashing, and writing Python penetration-testing tools.",
      },
      {
        phase: "Step 6 · Governance & Policy Perspective",
        courseName: "Cybersecurity (ADBI e-learning)",
        why: "Round out your technical skills with enterprise risk management and incident response frameworks.",
      },
    ],
    tip: "Tip: Practice legally in your own sandboxed VMs or authorized labs, and learn Python scripting early for automating security checks.",
  },
  {
    id: "math",
    title: "Mathematics (Foundations to University & Proofs)",
    keywords: ["math", "maths", "mathematics", "algebra", "calculus", "proof", "lean", "linear algebra", "geometry"],
    intro: "Whether you’re rebuilding school fundamentals or aiming for university calculus and formal proofs, follow this progression:",
    steps: [
      {
        phase: "Step 1 · Core School Maths to Precalculus",
        courseName: "Khan Academy",
        why: "Master arithmetic, algebra, geometry, and trigonometry with guided practice exercises until every skill is solid.",
      },
      {
        phase: "Step 2 · Visual Intuition Lab",
        courseName: "MathMania",
        why: "Interact visually with fractions, functions, derivatives, and integrals so formulas feel concrete.",
      },
      {
        phase: "Step 3 · Applied College Calculus",
        courseName: "Calculus with Python (freeCodeCamp)",
        why: "See college calculus explained alongside Python code for symbolic and numerical problem solving.",
      },
      {
        phase: "Step 4 · University Depth (Linear Algebra & ODEs)",
        courseName: "MIT OpenCourseWare",
        why: "Work through complete MIT lectures, notes, and problem sets with solutions.",
      },
      {
        phase: "Step 5 · Formal Mathematical Proofs",
        courseName: "Natural Number Game",
        why: "Learn rigorous proof writing interactively in Lean 4—and advance to Mathlib4 (Lean 4) for research-level formal math.",
      },
    ],
    tip: "Tip: Maths is learned by doing problems, not just watching videos. Use OpenShelf’s Quiz Generator after each topic to test recall!",
  },
  {
    id: "physics",
    title: "Physics & Robotics (From Scratch to Quantum)",
    keywords: ["physics", "mechanics", "quantum", "robotics", "kinematics", "nasa", "simulation", "engineering"],
    intro: "Build physical intuition visually first, connect it to calculus and simulations, then branch into robotics, open science, or quantum systems:",
    steps: [
      {
        phase: "Step 1 · Visual Mechanics & Energy",
        courseName: "PhysicsHub",
        why: "Explore forces, motion, and energy through zero-login browser simulations.",
      },
      {
        phase: "Step 2 · Equations Behind the Simulations",
        courseName: "myPhysicsLab",
        why: "See 50 real-time physics simulations paired directly with their differential equations.",
      },
      {
        phase: "Step 3 · Supporting Calculus & Linear Algebra",
        courseName: "MIT OpenCourseWare",
        why: "Strengthen your mathematical toolkit for mechanics, electromagnetism, and control systems.",
      },
      {
        phase: "Step 4 · Applied Track: Robotics or Open Science",
        courseName: "Robotics Coursework",
        why: "Follow a curated kinematics, control, and SLAM path (or try NASA Open Science Training for space data workflows).",
      },
      {
        phase: "Step 5 · Graduate Quantum Simulations",
        courseName: "QuTiP Tutorials",
        why: "Simulate qubits, Hamiltonians, and open quantum systems in Python.",
      },
    ],
    tip: "Tip: Always sketch a free-body diagram and check units first—most physics errors disappear when dimensions match.",
  },
  {
    id: "chem",
    title: "Chemistry (3D Molecules to Computational Chemistry)",
    keywords: ["chemistry", "chem", "molecule", "organic", "smiles", "atoms", "biochem"],
    intro: "Start by seeing molecules in 3D, learn core chemical principles from open textbooks, and progress into symmetry and Python cheminformatics:",
    steps: [
      {
        phase: "Step 1 · 2D to 3D Molecular Intuition",
        courseName: "MolView 3D Tutorial",
        why: "Draw molecules in 2D and immediately inspect their 3D bonding geometry.",
      },
      {
        phase: "Step 2 · Complete Open Chemistry Textbooks",
        courseName: "LibreTexts Chemistry",
        why: "Study atomic structure, stoichiometry, equilibrium, acids/bases, and organic chemistry for free.",
      },
      {
        phase: "Step 3 · SMILES & Molecular Representation",
        courseName: "Molecule Visualiser",
        why: "Learn how chemists encode molecular structures as SMILES text and render 3D models.",
      },
      {
        phase: "Step 4 · Symmetry & Computational Tools",
        courseName: "Otterbein Symmetry",
        why: "Explore 120+ interactive point groups, then move to Awesome Python Chemistry for computational research.",
      },
    ],
    tip: "Tip: Connect every textbook chapter back to 3D structure—molecular shape explains polarity, boiling points, and reactivity.",
  },
  {
    id: "money",
    title: "Economics, Finance & Startups",
    keywords: ["economics", "econ", "finance", "money", "business", "startup", "investing", "gdp", "inflation"],
    intro: "Build practical financial literacy first, then study modern university economics, real economic datasets, and entrepreneurship:",
    steps: [
      {
        phase: "Step 1 · Money, Banking & Micro/Macro Basics",
        courseName: "Khan Academy: Economics & Finance",
        why: "Learn supply & demand, interest rates, inflation, and personal finance from scratch.",
      },
      {
        phase: "Step 2 · Modern University Economics",
        courseName: "CORE Econ",
        why: "Read open-access textbooks built around real-world data, game theory, markets, and inequality.",
      },
      {
        phase: "Step 3 · Explore Real Economic Data",
        courseName: "FRED Economic Data",
        why: "Inspect live Federal Reserve charts on inflation (CPI), GDP, and interest rates yourself.",
      },
      {
        phase: "Step 4 · Startups or Computational Econ",
        courseName: "Y Combinator Startup School",
        why: "Learn how to talk to users and launch an MVP—or dive into QuantEcon for computational economics in Python/Julia.",
      },
    ],
    tip: "Tip: Whenever you read an economics claim in the news, look up the underlying time series in FRED or Our World in Data.",
  },
  {
    id: "media",
    title: "Media Literacy, Digital Privacy & Global Data",
    keywords: ["media", "fake news", "misinformation", "privacy", "journalism", "geopolitics", "world", "data literacy"],
    intro: "Sharpen your ability to verify claims, read global data critically, and protect your privacy online:",
    steps: [
      {
        phase: "Step 1 · Spot Manipulation Tactics",
        courseName: "Bad News Game",
        why: "Play a 20-minute interactive prebunking game that exposes how misinformation goes viral.",
      },
      {
        phase: "Step 2 · Source Verification Habits",
        courseName: "News Literacy Project",
        why: "Learn lateral reading, fact-checking workflows, and how to separate reporting from opinion.",
      },
      {
        phase: "Step 3 · Evidence-Based World Context",
        courseName: "Our World in Data",
        why: "Explore long-run global data on health, education, poverty, and energy (paired with CFR Backgrounders for geopolitics).",
      },
      {
        phase: "Step 4 · Protect Your Online Privacy",
        courseName: "EFF Surveillance Self-Defense",
        why: "Set up strong passwords, 2FA, and encryption, then browse Awesome Privacy for open-source alternatives.",
      },
    ],
    tip: "Tip: Practice lateral reading—open a new tab to check who funds or publishes a source before trusting a headline.",
  },
];

// Curated quiz question bank spanning all 8 topics & key courses
// Fields: { t: topicId, c: optional courseName, sub: subtopic, diff: "foundations"|"intermediate"|"challenge", q, opts: [4], a: answerIndex, exp: explanation }
export const QUIZ_BANK = [
  // TECH & PROGRAMMING — Frontend / freeCodeCamp / CS50 / Algorithms / Hardware / Security / Cloud
  {
    t: "tech", c: "freeCodeCamp", sub: "HTML & Semantic Web", diff: "foundations",
    q: "Why should you use semantic HTML elements like <nav>, <main>, and <article> instead of only <div> tags?",
    opts: ["They improve accessibility for screen readers and clarify document structure", "They automatically apply responsive CSS Grid layouts", "Browsers refuse to render text inside nested <div> elements", "They encrypt page content over HTTPS"],
    a: 0,
    exp: "Semantic tags convey meaning to assistive technologies, search engines, and developers without requiring extra ARIA roles.",
  },
  {
    t: "tech", c: "freeCodeCamp", sub: "CSS Flexbox & Grid", diff: "foundations",
    q: "In CSS Flexbox, what does `justify-content: space-between` do on a row flex container?",
    opts: ["Stacks items vertically with equal margins", "Places the first item at the start, the last at the end, and equal space between items", "Centers all items along the cross axis", "Forces every child to have identical pixel width"],
    a: 1,
    exp: "`justify-content` aligns items along the main axis; `space-between` distributes remaining space evenly between items with no outer gap.",
  },
  {
    t: "tech", c: "freeCodeCamp", sub: "CSS Flexbox & Grid", diff: "intermediate",
    q: "When is CSS Grid generally preferred over Flexbox?",
    opts: ["When styling inline text links", "When designing two-dimensional layouts controlling rows and columns simultaneously", "Only when targeting older browsers without CSS3", "When animating opacity transitions"],
    a: 1,
    exp: "Flexbox excels at one-dimensional rows or columns, whereas CSS Grid gives explicit control over both rows and columns at once.",
  },
  {
    t: "tech", c: "freeCodeCamp", sub: "JavaScript & DOM", diff: "foundations",
    q: "What is the key difference between `const` and `let` in JavaScript?",
    opts: ["`const` cannot be reassigned after initialization, while `let` can", "`const` makes all object properties deeply immutable", "`let` is globally scoped across files", "`const` only stores numbers and strings"],
    a: 0,
    exp: "`const` prevents reassigning the variable binding itself (though properties of a `const` object or array can still be mutated).",
  },
  {
    t: "tech", c: "freeCodeCamp", sub: "JavaScript & DOM", diff: "intermediate",
    q: "What does `event.preventDefault()` do inside a form's `submit` event listener?",
    opts: ["Deletes the form inputs from the DOM", "Stops the browser's default page reload/submission so JavaScript can handle it", "Blocks all future click events on the page", "Cancels pending network fetch requests"],
    a: 1,
    exp: "Calling `preventDefault()` prevents the browser's built-in navigation/reload behavior so single-page apps can validate and process the form in JS.",
  },
  {
    t: "tech", c: "freeCodeCamp", sub: "Frontend Libraries (React)", diff: "intermediate",
    q: "Why should you avoid mutating a React state array directly (e.g., using `.push()`) before calling `setState`?",
    opts: ["JavaScript arrays do not have a `.push()` method inside JSX", "React uses reference equality to detect changes, so in-place mutation can skip re-rendering", "It triggers an infinite browser reload loop", "React only supports string state values"],
    a: 1,
    exp: "Creating a new array (e.g., `[...items, newItem]`) gives React a new reference so it reliably knows to re-render the component.",
  },
  {
    t: "tech", c: "CS50", sub: "C, Arrays & Pointers", diff: "intermediate",
    q: "In C, what does a pointer variable actually store?",
    opts: ["A compressed copy of an array", "The memory address of another value", "The length of a string in bytes", "A compiled machine instruction"],
    a: 1,
    exp: "A pointer holds a memory address, allowing functions to inspect or modify data in place and build dynamic data structures.",
  },
  {
    t: "tech", c: "CS50", sub: "Memory Management", diff: "challenge",
    q: "What happens if a C program repeatedly calls `malloc()` inside a loop without calling `free()`?",
    opts: ["The compiler automatically garbage-collects unused blocks", "A memory leak occurs, consuming more heap memory until the process fails", "Pointers automatically become null after each iteration", "Stack variables are converted to global constants"],
    a: 1,
    exp: "C uses manual heap management; allocated blocks stay reserved until explicitly released with `free()`.",
  },
  {
    t: "tech", c: "CS50", sub: "Python & SQL Databases", diff: "foundations",
    q: "Why should SQL queries use parameterized placeholders (`?` or `$1`) instead of string concatenation with user input?",
    opts: ["Placeholders make tables store fewer rows", "They prevent SQL injection by separating query structure from data values", "String concatenation is illegal in Python", "Databases ignore `WHERE` clauses without placeholders"],
    a: 1,
    exp: "Parameterized queries treat user input strictly as data, preventing attackers from injecting malicious SQL commands.",
  },
  {
    t: "tech", c: "Byte-Sized Algorithms", sub: "Big O Time Complexity", diff: "foundations",
    q: "What is the worst-case time complexity of binary search on a sorted array of n elements?",
    opts: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
    a: 1,
    exp: "Binary search halves the remaining search space on every comparison, taking at most log2(n) steps.",
  },
  {
    t: "tech", c: "Byte-Sized Algorithms", sub: "Hash Tables & Arrays", diff: "intermediate",
    q: "Why do hash tables offer O(1) average-case lookup time?",
    opts: ["They sort all keys alphabetically on every insert", "A hash function maps a key directly to an array bucket index", "They only allow integer keys smaller than 100", "They search from both ends of the array simultaneously"],
    a: 1,
    exp: "Computing the hash directly gives the bucket index without scanning every item, assuming a good hash function and low collision rate.",
  },
  {
    t: "tech", c: "Algorithm Visualizer", sub: "Graph Search (BFS & DFS)", diff: "intermediate",
    q: "Which data structure drives Breadth-First Search (BFS) so that it explores nodes level by level?",
    opts: ["Stack (LIFO)", "Queue (FIFO)", "Binary heap", "Linked hash set only"],
    a: 1,
    exp: "BFS uses a FIFO queue so vertices closest to the starting node are visited first—guaranteeing shortest paths in unweighted graphs.",
  },
  {
    t: "tech", c: "Algorithm Visualizer", sub: "Sorting", diff: "intermediate",
    q: "What is the guaranteed worst-case time complexity of Merge Sort?",
    opts: ["O(n)", "O(n log n)", "O(n^2)", "O(log n)"],
    a: 1,
    exp: "Merge Sort always splits the array in half (log n levels) and merges n elements at each level, yielding O(n log n) even in the worst case.",
  },
  {
    t: "tech", c: "NandGame", sub: "Logic Gates", diff: "foundations",
    q: "Why is the NAND gate called a 'universal' logic gate?",
    opts: ["It uses less electricity than any wire", "Every other Boolean logic gate (NOT, AND, OR, XOR) can be constructed solely from NAND gates", "It works with decimal digits 0–9 directly", "It stores memory permanently without power"],
    a: 1,
    exp: "NAND is functionally complete: wiring NAND inputs together creates NOT, and combining NANDs builds AND, OR, and full CPUs.",
  },
  {
    t: "tech", c: "Nand2Tetris", sub: "CPU & Machine Architecture", diff: "intermediate",
    q: "What is the primary role of the Program Counter (PC) inside a CPU?",
    opts: ["To count how many users are logged in", "To hold the memory address of the next instruction to fetch and execute", "To compress files before writing to disk", "To convert analog audio signals to digital"],
    a: 1,
    exp: "The Program Counter increments after each instruction (or jumps on branches) to keep track of execution order in instruction memory.",
  },
  {
    t: "tech", c: "Elements of AI", sub: "Machine Learning", diff: "foundations",
    q: "What is 'overfitting' in machine learning?",
    opts: ["When a dataset has too many rows to fit in RAM", "When a model memorizes training data noise and performs poorly on unseen test data", "When a neural network runs on a GPU instead of a CPU", "When labels are missing from a training set"],
    a: 1,
    exp: "An overfit model achieves high training accuracy by fitting idiosyncrasies rather than generalizable patterns, hurting test performance.",
  },
  {
    t: "tech", c: "End-to-End Machine Learning (freeCodeCamp)", sub: "Evaluation & Leakage", diff: "challenge",
    q: "Why must feature scaling (like fitting a StandardScaler) be fit ONLY on the training split and not the full dataset?",
    opts: ["Fitting on the test set causes data leakage, giving overly optimistic validation scores", "Scalers fail if given more than 1,000 rows", "Test data cannot contain negative numbers", "It doubles the number of model parameters"],
    a: 0,
    exp: "Using test-set statistics (mean/variance) leaks future information into training; always fit preprocessing strictly on training data.",
  },
  {
    t: "tech", c: "Introduction to Cybersecurity (Cisco)", sub: "CIA Triad", diff: "foundations",
    q: "In cybersecurity's CIA triad, what does 'Integrity' protect against?",
    opts: ["Slow internet download speeds", "Unauthorized modification or tampering of data", "Forgetting to back up photos", "Weak screen brightness"],
    a: 1,
    exp: "Confidentiality keeps secrets private, Integrity ensures data hasn't been altered improperly, and Availability keeps systems accessible.",
  },
  {
    t: "tech", c: "Information Security (freeCodeCamp)", sub: "Password Security", diff: "intermediate",
    q: "Why should web applications store passwords using a salted slow hash like bcrypt or Argon2 instead of plain SHA-256?",
    opts: ["SHA-256 cannot hash strings longer than 8 characters", "Salting prevents rainbow-table lookups and slow key-derivation resists brute-force guessing", "bcrypt encrypts passwords so admins can email them back", "Plain SHA-256 only works on Windows servers"],
    a: 1,
    exp: "Unique per-user salts defeat precomputed tables, and intentional computational cost drastically slows offline GPU cracking.",
  },
  {
    t: "tech", c: "Linux Foundation", sub: "Secure Software Design", diff: "intermediate",
    q: "What does the Principle of Least Privilege state?",
    opts: ["Users should share one administrator account to simplify logging", "Every user, process, or service should receive only the minimum permissions needed for its task", "Source code should never be reviewed by peers", "All Linux files should use permission mode 777"],
    a: 1,
    exp: "Limiting privileges reduces blast radius if an account or service is compromised.",
  },
  {
    t: "tech", c: "Python Code Tutorials", sub: "Python Data Structures", diff: "foundations",
    q: "What is the main difference between a Python `list` and a `tuple`?",
    opts: ["Lists can only store numbers while tuples store text", "Lists are mutable (can be modified in place) while tuples are immutable", "Tuples cannot be indexed with square brackets", "Lists are always faster to hash as dictionary keys"],
    a: 1,
    exp: "Because tuples are immutable, they can be hashed and used as dictionary keys (when their elements are also immutable).",
  },
  {
    t: "tech", c: "Python Interview Questions", sub: "Generators & Memory", diff: "challenge",
    q: "Why would you use a generator (`yield`) instead of returning a full list when processing a 10 GB log file in Python?",
    opts: ["Generators run automatically across 16 CPU cores", "Generators produce items lazily one at a time, keeping memory usage near O(1)", "Lists cannot hold strings containing newlines", "Generators permanently compress files on disk"],
    a: 1,
    exp: "Lazy evaluation avoids loading all lines into RAM at once, letting you stream huge files efficiently.",
  },
  {
    t: "tech", c: "Google Cloud Skills Boost Path", sub: "Cloud & Containers", diff: "intermediate",
    q: "What key problem do containers (such as Docker) solve when deploying applications to the cloud?",
    opts: ["They replace the need for any application code", "They package code with its exact runtime dependencies so it behaves consistently across environments", "They eliminate all network latency worldwide", "They automatically translate Python into C++"],
    a: 1,
    exp: "Containers isolate the app and its libraries into a portable image, eliminating 'works on my machine' drift.",
  },
  {
    t: "tech", c: "Huawei Talent Learning", sub: "Networking Fundamentals", diff: "foundations",
    q: "How does TCP differ from UDP at the transport layer?",
    opts: ["TCP provides reliable, ordered delivery with acknowledgments; UDP is connectionless and lower-overhead", "UDP guarantees every packet arrives in order", "TCP is only used for video streaming", "UDP encrypts all traffic by default"],
    a: 0,
    exp: "TCP uses handshakes, sequencing, and retransmissions for reliability, whereas UDP prioritizes low latency (e.g., DNS, live media).",
  },

  // MATHEMATICS
  {
    t: "math", c: "Khan Academy", sub: "Linear Equations & Algebra", diff: "foundations",
    q: "In the linear equation y = 3x - 5, what do the numbers 3 and -5 represent?",
    opts: ["Slope is 3 and y-intercept is -5", "Slope is -5 and y-intercept is 3", "x-intercept is 3 and slope is -5", "Both are roots of the equation"],
    a: 0,
    exp: "In slope-intercept form y = mx + b, m = 3 is the rate of change (slope) and b = -5 is where the line crosses the y-axis.",
  },
  {
    t: "math", c: "Khan Academy", sub: "Geometry & Trigonometry", diff: "foundations",
    q: "A right triangle has legs of length 6 and 8. What is the length of its hypotenuse?",
    opts: ["10", "12", "14", "√48"],
    a: 0,
    exp: "By the Pythagorean theorem, c = √(6² + 8²) = √(36 + 64) = √100 = 10.",
  },
  {
    t: "math", c: "MathMania", sub: "Derivatives Visually", diff: "foundations",
    q: "Geometrically, what does the derivative f'(a) represent on the graph of y = f(x)?",
    opts: ["The area enclosed under the curve from 0 to a", "The slope of the tangent line to the curve at x = a", "The maximum height of the graph", "The distance from the origin to (a, f(a))"],
    a: 1,
    exp: "The derivative measures instantaneous rate of change, which equals the slope of the line tangent to the curve at that point.",
  },
  {
    t: "math", c: "Calculus with Python (freeCodeCamp)", sub: "Derivatives & Chain Rule", diff: "intermediate",
    q: "What is the derivative of f(x) = (3x + 1)² with respect to x?",
    opts: ["2(3x + 1)", "6(3x + 1)", "3(3x + 1)²", "9x² + 1"],
    a: 1,
    exp: "By the chain rule, multiply the outer derivative 2(3x + 1) by the inner derivative 3, giving 6(3x + 1).",
  },
  {
    t: "math", c: "Calculus with Python (freeCodeCamp)", sub: "Integrals", diff: "intermediate",
    q: "What is the definite integral ∫₀² 3x² dx?",
    opts: ["4", "6", "8", "12"],
    a: 2,
    exp: "An antiderivative of 3x² is x³. Evaluating x³ from 0 to 2 gives 2³ − 0³ = 8.",
  },
  {
    t: "math", c: "MIT OpenCourseWare", sub: "Linear Algebra", diff: "challenge",
    q: "For an n×n matrix A, what defines a nonzero eigenvector v with eigenvalue λ?",
    opts: ["A + v = λv", "Av = λv", "vᵀv = λ", "det(A) = v"],
    a: 1,
    exp: "Applying the linear transformation A to an eigenvector v only scales it by the scalar λ without changing its span.",
  },
  {
    t: "math", c: "Natural Number Game", sub: "Mathematical Induction", diff: "intermediate",
    q: "To prove a statement P(n) holds for all natural numbers n ≥ 0 by mathematical induction, what two parts must you prove?",
    opts: ["P(0) and P(100)", "The base case P(0) and the inductive step: assuming P(k) implies P(k + 1)", "That P(n) is true for all even numbers only", "That P(n) has no counterexamples below 10"],
    a: 1,
    exp: "Proving the base case and that truth carries from any k to k + 1 establishes P(n) for every natural number.",
  },
  {
    t: "math", c: "Mathlib4 (Lean 4)", sub: "Formal Proofs & Types", diff: "challenge",
    q: "Under the Curry-Howard correspondence used in Lean 4, what do propositions and proofs correspond to?",
    opts: ["Loops and arrays", "Types and terms (programs) inhabiting those types", "Strings and regular expressions", "Floating-point numbers and rounding errors"],
    a: 1,
    exp: "In dependent type theory, stating a theorem defines a type, and a valid proof is a well-typed term of that type verified by the kernel.",
  },

  // PHYSICS
  {
    t: "physics", c: "PhysicsHub", sub: "Newton’s Laws & Forces", diff: "foundations",
    q: "A constant net force of 20 N pushes a 4 kg box on a frictionless floor. What is its acceleration?",
    opts: ["2 m/s²", "5 m/s²", "16 m/s²", "80 m/s²"],
    a: 1,
    exp: "By Newton’s second law, a = F / m = 20 N / 4 kg = 5 m/s².",
  },
  {
    t: "physics", c: "PhysicsHub", sub: "Work & Energy", diff: "foundations",
    q: "If an object's speed doubles while its mass stays constant, what happens to its kinetic energy?",
    opts: ["It stays the same", "It doubles", "It quadruples (4×)", "It halves"],
    a: 2,
    exp: "Since KE = ½mv², kinetic energy scales with the square of velocity: (2v)² = 4v².",
  },
  {
    t: "physics", c: "myPhysicsLab", sub: "Oscillators & Chaos", diff: "intermediate",
    q: "What characterizes a chaotic mechanical system like a double pendulum at high energy?",
    opts: ["It violates conservation of energy", "Extreme sensitivity to initial conditions causes nearby trajectories to diverge rapidly", "It moves at constant velocity forever", "It has no governing differential equations"],
    a: 1,
    exp: "Chaotic systems are deterministic (obeying Newton/Lagrange equations), yet tiny changes in initial state grow exponentially over time.",
  },
  {
    t: "physics", c: "Robotics Coursework", sub: "PID Control", diff: "intermediate",
    q: "In a PID robot controller, what is the role of the Derivative (D) term?",
    opts: ["To amplify high-frequency sensor noise", "To dampen overshoot by reacting to how fast the error is changing", "To replace position sensors entirely", "To permanently lock motor torque to zero"],
    a: 1,
    exp: "The derivative term resists rapid changes in error, acting like virtual damping to reduce oscillation and overshoot.",
  },
  {
    t: "physics", c: "NASA Open Science Training", sub: "FAIR Data Principles", diff: "foundations",
    q: "What does the acronym FAIR stand for in open scientific data management?",
    opts: ["Fast, Automated, Indexed, Restricted", "Findable, Accessible, Interoperable, Reusable", "Free, Anonymous, Internal, Raw", "Federated, Archived, Immutable, Remote"],
    a: 1,
    exp: "FAIR principles ensure scientific datasets can be discovered, accessed, combined across tools, and reliably reused by other researchers.",
  },
  {
    t: "physics", c: "QuTiP Tutorials", sub: "Qubits & Superposition", diff: "challenge",
    q: "How does a qubit differ from a classical bit before measurement?",
    opts: ["A qubit can only be 0", "A qubit can exist in a complex linear superposition α|0⟩ + β|1⟩ with |α|² + |β|² = 1", "A qubit always stores 64 classical bits", "A qubit never experiences decoherence"],
    a: 1,
    exp: "A pure qubit state is a unit vector in a 2D complex Hilbert space, where |α|² and |β|² give measurement probabilities.",
  },

  // CHEMISTRY
  {
    t: "chem", c: "MolView 3D Tutorial", sub: "VSEPR 3D Geometry", diff: "foundations",
    q: "According to VSEPR theory, why is a water molecule (H₂O) bent instead of linear?",
    opts: ["Hydrogen atoms attract each other magnetically", "Two lone electron pairs on oxygen repel the bonding pairs, pushing them into a bent angle (~104.5°)", "Oxygen forms triple bonds with hydrogen", "Water has zero valence electrons"],
    a: 1,
    exp: "Four electron domains around oxygen arrange tetrahedrally; the two unshared lone pairs repel strongly, producing a bent molecular geometry.",
  },
  {
    t: "chem", c: "LibreTexts Chemistry", sub: "Acids, Bases & pH", diff: "foundations",
    q: "A solution changes from pH 5 to pH 3. How does its hydrogen ion [H⁺] concentration change?",
    opts: ["Increases by 2×", "Increases by 100×", "Decreases by 100×", "Stays unchanged"],
    a: 1,
    exp: "pH is a base-10 logarithmic scale (pH = -log₁₀[H⁺]); a drop of 2 pH units means 10² = 100 times higher [H⁺] concentration.",
  },
  {
    t: "chem", c: "LibreTexts Chemistry", sub: "Chemical Equilibrium", diff: "intermediate",
    q: "What does Le Chatelier’s principle predict when you stress a chemical system at equilibrium?",
    opts: ["The reaction permanently stops", "The equilibrium shifts in the direction that partially counteracts the imposed change", "Catalysts change the final equilibrium constant K", "Mass is no longer conserved"],
    a: 1,
    exp: "Adding reactant, altering pressure, or changing temperature causes the system to shift to relieve that stress and establish a new balance.",
  },
  {
    t: "chem", c: "Molecule Visualiser", sub: "SMILES Notation", diff: "intermediate",
    q: "In SMILES notation, what molecule is represented by `CCO`?",
    opts: ["Carbon dioxide", "Ethanol (CH₃CH₂OH)", "Methane", "Benzene"],
    a: 1,
    exp: "SMILES implies hydrogens automatically: `C-C-O` represents two single-bonded carbons attached to an oxygen—ethanol.",
  },
  {
    t: "chem", c: "Otterbein Symmetry", sub: "Point Groups & Chirality", diff: "challenge",
    q: "Which symmetry element guarantees that a molecule is achiral (superimposable on its mirror image)?",
    opts: ["A C₂ rotational axis alone", "An improper rotation axis S_n (such as a mirror plane σ = S₁ or inversion center i = S₂)", "Having more than four carbon atoms", "Containing a double bond"],
    a: 1,
    exp: "Any improper axis S_n (including reflection planes and inversion centers) maps a molecule onto its mirror image, making it achiral.",
  },

  // BODY & MIND
  {
    t: "mind", c: "PsyToolkit Stroop Task", sub: "Selective Attention", diff: "foundations",
    q: "What causes slower reaction times during incongruent trials in the Stroop task (e.g., the word 'RED' printed in blue ink)?",
    opts: ["Color blindness in most participants", "Automatic word reading interferes with the controlled task of naming the ink color", "Words take longer to see than colors", "Monitors refresh blue pixels more slowly"],
    a: 1,
    exp: "Reading is highly automatized in fluent readers, so inhibiting the word meaning to name the ink color requires extra cognitive control.",
  },
  {
    t: "mind", c: "NHS Every Mind Matters", sub: "Cognitive Reframing & Resilience", diff: "foundations",
    q: "What is the goal of 'cognitive reframing' when dealing with stressful thoughts?",
    opts: ["Ignoring every real problem completely", "Spotting unhelpful or catastrophic assumptions and replacing them with more balanced, evidence-based thoughts", "Suppressing all emotions permanently", "Avoiding sleep during busy weeks"],
    a: 1,
    exp: "Reframing doesn't deny difficulties—it tests distorted automatic thoughts against facts so you can respond more constructively.",
  },
  {
    t: "mind", c: "NHS Live Well: Exercise", sub: "Exercise Guidelines", diff: "foundations",
    q: "How much moderate-intensity aerobic activity per week do public health guidelines (like the NHS) generally recommend for adults?",
    opts: ["At least 150 minutes per week, plus strength activities on 2+ days", "10 minutes once per month", "Only vigorous sprinting every single day", "At least 15 hours of running per week"],
    a: 0,
    exp: "150 minutes of moderate activity (or 75 minutes vigorous) spread across the week plus muscle-strengthening twice a week supports long-term health.",
  },
  {
    t: "mind", c: "Awesome Neuropsychology", sub: "Neuroimaging Methods", diff: "intermediate",
    q: "How do EEG and fMRI compare as tools for studying brain activity?",
    opts: ["EEG has high temporal resolution (milliseconds) while fMRI has higher spatial resolution (millimeters)", "fMRI is faster than EEG at tracking millisecond electrical spikes", "EEG requires radioactive tracers", "Neither method is non-invasive"],
    a: 0,
    exp: "EEG measures electrical potentials directly at the scalp (fast timing, blurrier location); fMRI tracks blood-oxygen changes (sharp location, slower hemodynamic lag).",
  },

  // MONEY & BUSINESS
  {
    t: "money", c: "Khan Academy: Economics & Finance", sub: "Opportunity Cost", diff: "foundations",
    q: "What is the 'opportunity cost' of choosing to spend Saturday working on a side project instead of taking a paid shift?",
    opts: ["Only the electricity bill for your laptop", "The value of the next-best alternative you gave up (the wages from that shift)", "The total cost of all jobs you have ever held", "Zero, because you didn't spend cash"],
    a: 1,
    exp: "Opportunity cost captures the benefit of the best foregone alternative whenever you allocate scarce time or money.",
  },
  {
    t: "money", c: "Khan Academy: Economics & Finance", sub: "Compound Interest", diff: "foundations",
    q: "Why does compound interest grow money faster over long periods than simple interest?",
    opts: ["Banks double the rate every January", "Each period's interest is calculated on both the original principal and previously earned interest", "Simple interest is illegal for savings accounts", "Compound interest ignores inflation"],
    a: 1,
    exp: "Earning 'interest on interest' creates exponential growth rather than linear growth.",
  },
  {
    t: "money", c: "CORE Econ", sub: "Game Theory & Externalities", diff: "intermediate",
    q: "What is a 'negative externality' in economics?",
    opts: ["A company losing money on a failed product launch", "A cost imposed on third parties who were not part of a market transaction (like air pollution)", "A discount offered during seasonal sales", "A tax cut for small businesses"],
    a: 1,
    exp: "When market prices omit side effects on outsiders, markets tend to overproduce activities with negative externalities unless corrected.",
  },
  {
    t: "money", c: "Y Combinator Startup School", sub: "Building an MVP", diff: "foundations",
    q: "What is the main purpose of building a Minimum Viable Product (MVP) quickly?",
    opts: ["To launch a polished final product after 2 years in stealth", "To put a working core solution in front of real users fast so you can learn whether it solves a real problem", "To spend as much venture capital as possible", "To skip talking to customers"],
    a: 1,
    exp: "An MVP tests your riskiest assumptions with real user feedback early, preventing months spent building features nobody wants.",
  },
  {
    t: "money", c: "FRED Economic Data", sub: "Real vs Nominal GDP", diff: "intermediate",
    q: "Why do economists use 'Real GDP' instead of 'Nominal GDP' to compare economic output across decades?",
    opts: ["Real GDP adjusts for inflation so it measures actual changes in output volume rather than rising prices", "Nominal GDP excludes all manufacturing", "Real GDP only counts physical cash transactions", "Nominal GDP is measured in hours instead of currency"],
    a: 0,
    exp: "Holding prices constant to a base year isolates true production growth from general price-level inflation.",
  },
  {
    t: "money", c: "QuantEcon", sub: "Markov Chains", diff: "challenge",
    q: "What defines the Markov property in a stochastic economic model?",
    opts: ["Every variable must increase monotonically", "The probability distribution of the next state depends only on the current state, not the earlier history", "Transition probabilities must all equal 0.5", "The system can never reach a stationary distribution"],
    a: 1,
    exp: "Memorylessness—P(X_{t+1} | X_t, X_{t-1}, ...) = P(X_{t+1} | X_t)—makes dynamic economic models tractable.",
  },

  // WORLD & SOCIETY
  {
    t: "world", c: "Our World in Data", sub: "Reading Global Charts", diff: "foundations",
    q: "Why is it usually misleading to compare total national CO₂ emissions without also looking at per-capita emissions?",
    opts: ["Total emissions ignore population size, so large populous countries look higher even if average individual emissions are lower", "Per-capita charts always hide industrial activity", "Total emissions cannot be measured accurately", "Population size never affects energy demand"],
    a: 0,
    exp: "Both metrics answer different questions: totals matter for global climate impact, while per-capita reveals individual footprint and equity.",
  },
  {
    t: "world", c: "CFR Backgrounders", sub: "Geopolitics & Diplomacy", diff: "intermediate",
    q: "What is 'multilateralism' in international relations?",
    opts: ["One country acting alone without treaties", "Multiple nations coordinating policy or resolving shared challenges through collective institutions and agreements", "Closing all national borders to trade", "Replacing diplomacy with bilateral tariffs only"],
    a: 1,
    exp: "Multilateral frameworks (like UN agencies, climate accords, or regional alliances) coordinate three or more states around shared rules.",
  },
  {
    t: "world", c: "ACLED on HDX", sub: "Conflict Data & Bias", diff: "intermediate",
    q: "When analyzing event-based conflict datasets like ACLED, why must researchers account for 'reporting bias'?",
    opts: ["Event counts are randomly generated", "Areas with internet blackouts or few journalists may record fewer events than actually occurred", "Databases only log events from capital cities", "Historical dates cannot be stored in CSV format"],
    a: 1,
    exp: "Media access and local monitoring vary widely across regions, so spikes or drops in reported events can partly reflect reporting coverage.",
  },

  // MEDIA & DIGITAL LITERACY
  {
    t: "media", c: "Bad News Game", sub: "Misinformation Tactics", diff: "foundations",
    q: "How does 'prebunking' (like the Bad News Game) help people resist misinformation?",
    opts: ["By blocking all news websites permanently", "By exposing people to weakened examples of manipulation tactics in advance so they recognize them in the wild", "By memorizing every true fact on the internet", "By relying purely on social media likes"],
    a: 1,
    exp: "Like a vaccine for manipulation, learning tactics such as impersonation, polarization, and conspiracy framing makes them easier to spot.",
  },
  {
    t: "media", c: "News Literacy Project", sub: "Lateral Reading", diff: "foundations",
    q: "What is 'lateral reading' when evaluating an unfamiliar website's credibility?",
    opts: ["Reading the homepage from top to bottom very slowly", "Opening new tabs to check what independent, reputable sources say about the site and its claims", "Checking only whether the site has a clean logo and `.org` domain", "Counting how many times the article was shared"],
    a: 1,
    exp: "Professional fact-checkers leave the page immediately to investigate who runs the site and verify claims across independent sources.",
  },
  {
    t: "media", c: "EFF Surveillance Self-Defense", sub: "Encryption & Metadata", diff: "intermediate",
    q: "Even when a messaging app uses End-to-End Encryption (E2EE), what information can still be exposed as 'metadata'?",
    opts: ["The full plain-text contents of every message", "Who communicated with whom, when, and how often", "Your private encryption key", "Deleted draft messages never sent"],
    a: 1,
    exp: "E2EE protects message content from servers in the middle, but network and service metadata (participants, timestamps, message sizes) can still reveal patterns.",
  },
  {
    t: "media", c: "Awesome Privacy", sub: "Privacy Tool Selection", diff: "intermediate",
    q: "Why do privacy advocates often prefer open-source security tools over closed-source alternatives?",
    opts: ["Open-source software can never have bugs", "Independent security researchers can audit the source code to verify privacy claims and spot backdoors", "Open-source apps never connect to the internet", "Closed-source tools cannot use HTTPS"],
    a: 1,
    exp: "Publicly inspectable code allows independent verification rather than requiring blind trust in marketing claims.",
  },
];

// Global education evidence data (preserved verbatim from original index.html)
export const LP = [
  ["Central Sahel", 94],
  ["Sub-Saharan Africa", 89],
  ["Low & middle income", 70],
];

export const TK = [
  "<b>70%</b> of 10-year-olds in low and middle income countries can’t read a simple text · World Bank",
  "<b>273M</b> children and youth out of school, up for the 7th year · UNESCO 2026",
  "<b>44M</b> more teachers needed by 2030 · UNESCO",
  "<b>2.2B</b> people still offline · ITU 2025",
  "<b>−9 / −14</b> OECD maths and reading points since 2022 · PISA 2025",
  "<b>6M</b> more children could leave school by end-2026 after aid cuts · UNICEF",
  "<b>94%</b> of 10-year-olds in the Central Sahel can’t read a simple text · World Bank 2025",
];

export const PISA = {
  math: {
    top: [["B-S-J-Z (China)", 612], ["Singapore", 563], ["Macao (China)", 549], ["Chinese Taipei", 546], ["Japan", 525], ["Korea", 522]],
    low: [["Morocco", 355], ["Kyrgyzstan", 364], ["Indonesia", 364], ["Ecuador", 366], ["Cambodia", 366], ["Argentina", 367]],
  },
  read: {
    top: [["Singapore", 535], ["B-S-J-Z (China)", 527], ["Chinese Taipei", 508], ["Japan", 503], ["Macao (China)", 501], ["Korea", 501]],
    low: [["Cambodia", 347], ["Armenia", 348], ["Palestinian Auth.", 350], ["Paraguay", 352], ["North Macedonia", 357], ["Jordan", 363]],
  },
  sci: {
    top: [["B-S-J-Z (China)", 597], ["Singapore", 560], ["Macao (China)", 541], ["Chinese Taipei", 540], ["Japan", 538], ["Estonia", 527]],
    low: [["Kyrgyzstan", 363], ["Armenia", 369], ["Lebanon", 372], ["Philippines", 373], ["North Macedonia", 378], ["Cambodia", 382]],
  },
};

export const NEWS = [
  ["8 Sep 2026", "PISA 2025: maths and reading hit record lows", "Across OECD countries maths fell 9 points and reading 14 points since 2022. Scores were already slipping before 2020, and more screen time and less reading for pleasure go with weaker results.", "OECD", "https://www.oecd.org/en/publications/2026/09/pisa-2025-results-volume-i_5265bfb1/"],
  ["6 Oct 2026", "The world needs 50 million more teachers by 2030", "UNESCO and partners say 44 million are needed for universal primary and secondary schooling, with more needed for pre-primary.", "Africanews / AP", "https://www.africanews.com/amp/2026/10/06/world-needs-50-million-additional-teachers-by-2030-unesco-says/"],
  ["2026", "AI supports learning only when it is guided", "The OECD Digital Education Outlook finds generative AI can help when built on clear teaching principles. Without them it lifts task results but not real learning.", "OECD", "https://www.oecd.org/en/publications/oecd-digital-education-outlook-2026_062a7394-en.html"],
  ["Mar 2026", "273 million children and youth are out of school", "UNESCO’s 2026 monitoring report shows the out-of-school population rising for a seventh straight year.", "UN News", "https://news.un.org/en/story/2026/03/1167200"],
  ["Sep 2025", "Aid cuts could push 6 million more children out of school", "UNICEF warned that falling education funding could add 6 million out-of-school children by the end of 2026.", "UNICEF", "https://www.unicef.org/press-releases/global-funding-cuts-could-force-6-million-more-children-out-school-coming-year"],
];

export const FOLLOW = [
  ["UNESCO Global Education Monitoring Report", "https://www.unesco.org/gem-report"],
  ["UNESCO Institute for Statistics data", "https://data.uis.unesco.org"],
  ["World Bank: Education", "https://www.worldbank.org/en/topic/education"],
  ["Our World in Data: Education", "https://ourworldindata.org/education"],
];

export const RES = [
  ["Open access", "Are OER and open practices effective in improving learning achievement?", "Meta-analysis, 2023, Int. J. of Educational Technology in Higher Education", "A meta-analysis of 25 studies with about 120,000 participants. The effect varies by subject, level of education and region.", "https://doi.org/10.1186/s41239-023-00424-3"],
  ["Open access", "Efficacy of open textbook adoption on learning performance and course withdrawal", "Clinton and Khan, 2019, AERA Open", "A meta-analysis of postsecondary studies that found no difference in learning efficacy between open and commercial textbooks.", "https://commons.und.edu/ehb-fac/42"],
  ["Open access", "Open educational resources and college textbook choices", "Hilton III, 2016, Educational Technology Research and Development", "A review of research on efficacy and perceptions, including nine studies on learning outcomes covering 46,149 students.", "https://doi.org/10.1007/s11423-016-9434-9"],
  ["Open access", "The multi-year impact of Canada’s first Zero Textbook Cost initiative", "Jhangiani, Pakkal and Xia, 2025, Open Praxis", "Finds that moving to free open resources did not come at the expense of student outcomes.", "https://files.eric.ed.gov/fulltext/EJ1481168.pdf"],
  ["Open report", "2023 Cost-Effective Approaches to Improve Global Learning (“Smart Buys”)", "Global Education Evidence Advisory Panel, World Bank and partners", "Ranks what works for learning in low and middle income countries. Supporting teachers and teaching at the right level rank highly, while buying hardware without other changes is a poor buy.", "https://www.worldbank.org/en/topic/teachingandlearning/publication/cost-effective-approaches-to-improve-global-learning"],
  ["Open report", "What is learning poverty?", "World Bank and UNESCO Institute for Statistics", "Defines the measure used on this site: being unable to read and understand a simple text by age 10.", "https://www.worldbank.org/en/topic/education/brief/what-is-learning-poverty"],
];
