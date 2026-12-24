/**
 * ML Roadmap Recommendation & Path Sequencing Engine
 * 
 * Uses Multi-Criteria Decision Analysis (MCDA), Company Frequency Matrices,
 * and Directed Acyclic Graph (DAG) Prerequisite Modeling to generate a
 * personalized, mathematically optimized learning path for DSA preparation.
 */

// 1. TOPIC PREREQUISITE DAG (Topological Level 0 to 5)
export const TOPIC_PREREQUISITE_TIERS = {
  // Tier 0: Absolute Fundamentals
  "programming-basics": { tier: 0, priority: 1, name: "Programming Basics" },
  "time-and-space-complexity": { tier: 0, priority: 2, name: "Time and Space Complexity" },

  // Tier 1: Core Linear Structures
  "arrays": { tier: 1, priority: 3, name: "Arrays" },
  "strings": { tier: 1, priority: 4, name: "Strings" },
  "searching": { tier: 1, priority: 5, name: "Searching" },
  "sorting": { tier: 1, priority: 6, name: "Sorting" },

  // Tier 2: Linear Pointer & Memory Management
  "linked-lists": { tier: 2, priority: 7, name: "Linked Lists" },
  "stacks": { tier: 2, priority: 8, name: "Stacks" },
  "queues": { tier: 2, priority: 9, name: "Queues" },
  "hashing": { tier: 2, priority: 10, name: "Hashing" },

  // Tier 3: Non-Linear Hierarchies & Divide-and-Conquer
  "recursion": { tier: 3, priority: 11, name: "Recursion" },
  "binary-search": { tier: 3, priority: 12, name: "Binary Search" },
  "trees": { tier: 3, priority: 13, name: "Trees" },
  "binary-search-trees": { tier: 3, priority: 14, name: "Binary Search Trees" },

  // Tier 4: Priority & Exploration
  "heaps": { tier: 4, priority: 15, name: "Heaps" },
  "backtracking": { tier: 4, priority: 16, name: "Backtracking" },
  "greedy-algorithms": { tier: 4, priority: 17, name: "Greedy Algorithms" },

  // Tier 5: Advanced Graph & Dynamic Programming
  "graphs": { tier: 5, priority: 18, name: "Graphs" },
  "dynamic-programming": { tier: 5, priority: 19, name: "Dynamic Programming" },
  "tries": { tier: 5, priority: 20, name: "Tries" },
  "bit-manipulation": { tier: 5, priority: 21, name: "Bit Manipulation" },
};

// Natural Next Topic Progression Map for Mastery Celebrations
export const TOPIC_NEXT_TARGET = {
  "arrays": { slug: "linked-lists", name: "Linked Lists", icon: "🔗", reason: "You mastered continuous indexing & two-pointer tricks! Now master dynamic pointer manipulation and node-based chains." },
  "strings": { slug: "linked-lists", name: "Linked Lists", icon: "🔗", reason: "Great string handling skills! Next up is dynamic pointer nodes and linked structures." },
  "linked-lists": { slug: "stacks", name: "Stacks & Queues", icon: "🥞", reason: "Pointer fundamentals conquered! Time to master LIFO/FIFO evaluation and monotonic stacks." },
  "stacks": { slug: "binary-search", name: "Binary Search", icon: "🔍", reason: "Stack structures mastered! Level up to logarithmic divide-and-conquer searching." },
  "queues": { slug: "binary-search", name: "Binary Search", icon: "🔍", reason: "Queue traversal conquered! Proceed to logarithmic divide-and-conquer binary search." },
  "binary-search": { slug: "trees", name: "Trees & Binary Trees", icon: "🌳", reason: "Binary search mastered! Step into hierarchical branching tree traversals." },
  "trees": { slug: "heaps", name: "Heaps & Priority Queues", icon: "⛰️", reason: "Hierarchical trees conquered! Learn priority heap ordering and greedy extraction." },
  "heaps": { slug: "graphs", name: "Graphs", icon: "🕸️", reason: "Priority queues mastered! Advance into cyclic graphs, BFS, DFS, and topological sorting." },
  "graphs": { slug: "dynamic-programming", name: "Dynamic Programming", icon: "⚡", reason: "Graph state-space mastered! Tackle overlapping subproblems and optimal substructures." },
  "dynamic-programming": { slug: "backtracking", name: "Backtracking & Recursion", icon: "🔄", reason: "DP conquered! Learn complete state search and pruning with backtracking." },
  "recursion": { slug: "trees", name: "Trees", icon: "🌳", reason: "Recursive thinking solid! Apply it directly to binary tree traversals." },
  "sorting": { slug: "binary-search", name: "Binary Search", icon: "🔍", reason: "Sorting algorithms mastered! Exploit sorted order with binary search." },
  "searching": { slug: "binary-search", name: "Binary Search", icon: "🔍", reason: "Linear search mastered! Level up to logarithmic binary search." },
  "hashing": { slug: "trees", name: "Trees", icon: "🌳", reason: "Hash maps conquered! Step into ordered tree maps." },
  "programming-basics": { slug: "arrays", name: "Arrays", icon: "📦", reason: "Basics mastered! Begin with the foundational array data structure." },
  "time-and-space-complexity": { slug: "arrays", name: "Arrays", icon: "📦", reason: "Complexity analysis clear! Dive into array operations and asymptotic bounds." },
};

export function normalizeTopicSlug(raw) {
  if (!raw) return "arrays";
  const s = raw.toLowerCase().trim().replace(/[\s_]+/g, "-");
  if (s.includes("array")) return "arrays";
  if (s.includes("string")) return "strings";
  if (s.includes("linked") || s.includes("ll")) return "linked-lists";
  if (s.includes("stack")) return "stacks";
  if (s.includes("queue")) return "queues";
  if (s.includes("tree")) return "trees";
  if (s.includes("search")) return "binary-search";
  if (s.includes("graph")) return "graphs";
  if (s.includes("dp") || s.includes("dynamic")) return "dynamic-programming";
  if (s.includes("heap")) return "heaps";
  if (s.includes("hash")) return "hashing";
  if (s.includes("sort")) return "sorting";
  if (s.includes("recur")) return "recursion";
  if (s.includes("backtrack")) return "backtracking";
  return s;
}

// 2. COMPANY INTERVIEW FREQUENCY DISTRIBUTION MATRIX
export const COMPANY_FREQUENCY_MATRIX = {
  google: {
    name: "Google",
    weights: {
      "graphs": 0.98,
      "trees": 0.95,
      "dynamic-programming": 0.95,
      "binary-search": 0.90,
      "arrays": 0.88,
      "heaps": 0.85,
      "recursion": 0.82,
      "tries": 0.80,
      "backtracking": 0.78,
      "strings": 0.75,
    },
    defaultWeight: 0.60,
  },
  amazon: {
    name: "Amazon",
    weights: {
      "arrays": 0.98,
      "trees": 0.94,
      "strings": 0.92,
      "hashing": 0.90,
      "heaps": 0.88,
      "linked-lists": 0.85,
      "greedy-algorithms": 0.82,
      "stacks": 0.80,
      "queues": 0.80,
      "dynamic-programming": 0.78,
      "graphs": 0.75,
    },
    defaultWeight: 0.65,
  },
  microsoft: {
    name: "Microsoft",
    weights: {
      "strings": 0.95,
      "arrays": 0.92,
      "linked-lists": 0.92,
      "trees": 0.90,
      "binary-search": 0.88,
      "stacks": 0.85,
      "dynamic-programming": 0.82,
      "graphs": 0.78,
      "hashing": 0.85,
    },
    defaultWeight: 0.65,
  },
  meta: {
    name: "Meta",
    weights: {
      "arrays": 0.98,
      "strings": 0.95,
      "binary-search": 0.92,
      "trees": 0.90,
      "recursion": 0.88,
      "hashing": 0.88,
      "graphs": 0.85,
      "dynamic-programming": 0.80,
    },
    defaultWeight: 0.60,
  },
  apple: {
    name: "Apple",
    weights: {
      "arrays": 0.92,
      "trees": 0.90,
      "linked-lists": 0.88,
      "strings": 0.88,
      "bit-manipulation": 0.85,
      "heaps": 0.82,
      "graphs": 0.80,
    },
    defaultWeight: 0.65,
  },
  netflix: {
    name: "Netflix",
    weights: {
      "arrays": 0.95,
      "hashing": 0.92,
      "heaps": 0.90,
      "graphs": 0.88,
      "dynamic-programming": 0.85,
      "trees": 0.85,
    },
    defaultWeight: 0.60,
  },
  uber: {
    name: "Uber",
    weights: {
      "graphs": 0.98,
      "heaps": 0.92,
      "arrays": 0.90,
      "dynamic-programming": 0.88,
      "trees": 0.85,
      "binary-search": 0.82,
    },
    defaultWeight: 0.60,
  },
  adobe: {
    name: "Adobe",
    weights: {
      "strings": 0.95,
      "arrays": 0.92,
      "linked-lists": 0.90,
      "trees": 0.85,
      "dynamic-programming": 0.82,
      "stacks": 0.80,
    },
    defaultWeight: 0.65,
  },
};

// 3. DIFFICULTY FIT DISTRIBUTION
export const DIFFICULTY_PREFERENCE = {
  beginner: {
    targetRatios: { Beginner: 0.40, Easy: 0.45, Medium: 0.15, Hard: 0.00 },
    weights: { Beginner: 1.0, Easy: 0.9, Medium: 0.5, Hard: 0.1 },
  },
  intermediate: {
    targetRatios: { Beginner: 0.10, Easy: 0.35, Medium: 0.45, Hard: 0.10 },
    weights: { Beginner: 0.4, Easy: 0.85, Medium: 1.0, Hard: 0.6 },
  },
  advanced: {
    targetRatios: { Beginner: 0.00, Easy: 0.15, Medium: 0.55, Hard: 0.30 },
    weights: { Beginner: 0.1, Easy: 0.5, Medium: 0.95, Hard: 1.0 },
  },
};

/**
 * Predicts and sequences optimal question roadmap using ML scoring
 */
export function generateMLPersonalizedPath(allQuestions, options = {}) {
  const {
    targetCompany = "google",
    experienceLevel = "intermediate",
    timelineDays = 30,
    dailyHours = 2,
    userHistory = {},
    coveredTopics = [],
    focusTopic = null,
    focusTopics = [],
  } = options;

  const companyKey = targetCompany.toLowerCase().trim();
  const companyConfig = COMPANY_FREQUENCY_MATRIX[companyKey] || COMPANY_FREQUENCY_MATRIX.google;
  const levelKey = (experienceLevel || "intermediate").toLowerCase();
  const levelConfig = DIFFICULTY_PREFERENCE[levelKey] || DIFFICULTY_PREFERENCE.intermediate;
  const coveredSet = new Set((coveredTopics || []).map((t) => t.toLowerCase().trim()));

  // Normalize multiple focus topics (handles array, comma-separated string, or single string)
  let rawFocusList = [];
  if (Array.isArray(focusTopics) && focusTopics.length > 0) {
    rawFocusList = focusTopics;
  } else if (Array.isArray(focusTopic)) {
    rawFocusList = focusTopic;
  } else if (typeof focusTopic === 'string' && focusTopic.trim()) {
    rawFocusList = focusTopic.split(',').map((s) => s.trim()).filter(Boolean);
  }

  const focusSlugs = Array.from(new Set(rawFocusList.map(normalizeTopicSlug).filter(Boolean)));
  const primaryFocusSlug = focusSlugs[0] || (focusTopic ? normalizeTopicSlug(focusTopic) : null);

  // Determine question capacity based on timeline
  // 30 Days = ~20-25 questions, 60 Days = ~35 questions, 90 Days = ~50 questions
  let targetQuestionCount = 24;
  if (timelineDays <= 30) targetQuestionCount = Math.min(allQuestions.length, 24);
  else if (timelineDays <= 60) targetQuestionCount = Math.min(allQuestions.length, 36);
  else targetQuestionCount = allQuestions.length;

  // 1. COMPUTE INDIVIDUAL ML IMPORTANCE SCORE FOR EACH QUESTION
  const scoredQuestions = allQuestions.map((q) => {
    const topicSlug = q.topic || "arrays";
    const tierInfo = TOPIC_PREREQUISITE_TIERS[topicSlug] || { tier: 1, priority: 3, name: topicSlug };
    const isTopicCovered = coveredSet.has(topicSlug.toLowerCase());

    // A. Company Frequency Alignment (w1 = 0.35)
    let companyScore = companyConfig.weights[topicSlug] || companyConfig.defaultWeight;
    if (q.company && q.company.toLowerCase() === companyKey) {
      companyScore = 1.0; // Exact company tag bonus!
    }

    // B. Difficulty Match (w2 = 0.25)
    let diffScore = levelConfig.weights[q.difficulty] || 0.7;

    // C. Prerequisite Topological Readiness (w3 = 0.25)
    const tierScore = 1.0 - (tierInfo.tier * 0.08);

    // D. User Weakness Gap Adjustment (w4 = 0.15)
    let weaknessBonus = 0.5;
    if (userHistory.weakTopics && userHistory.weakTopics.includes(topicSlug)) {
      weaknessBonus = 0.9; // Prioritize topics where user has struggled previously
    }

    // E. Knowledge Gap Multiplier (Covered vs Uncovered Topics)
    // If user already mastered/covered this topic:
    // - Easy/Beginner problems are deprioritized (multiplier 0.5) so user doesn't repeat basics.
    // - Medium/Hard problems retain interview practice value.
    // - If topic is NOT covered, grant a 1.25x knowledge-gap boost so the curriculum teaches what they need!
    let gapMultiplier = 1.0;
    if (isTopicCovered) {
      if (q.difficulty === "Beginner" || q.difficulty === "Easy") {
        gapMultiplier = 0.5;
      } else {
        gapMultiplier = 0.85;
      }
    } else if (coveredSet.size > 0) {
      gapMultiplier = 1.25; // Prioritize unlearned gap topics!
    }

    // Composite ML Score with Gap Multiplier
    const baseScore = (0.35 * companyScore) + (0.25 * diffScore) + (0.25 * tierScore) + (0.15 * weaknessBonus);
    const finalScore = baseScore * gapMultiplier;

    return {
      question: q,
      topicSlug,
      tier: tierInfo.tier,
      tierPriority: tierInfo.priority,
      score: finalScore,
      companyScore,
      difficulty: q.difficulty,
      isTopicCovered,
    };
  });

  // 2. SEED SELECTION: Pick top-scored candidates per prerequisite tier
  // Group by tier to ensure foundational progression
  const tierGroups = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [] };
  for (const item of scoredQuestions) {
    const t = Math.min(5, Math.max(0, item.tier));
    tierGroups[t].push(item);
  }

  // Sort within each tier by ML score descending
  for (let t = 0; t <= 5; t++) {
    tierGroups[t].sort((a, b) => b.score - a.score);
  }

  // Balanced selection across tiers to form a coherent curriculum
  const selectedList = [];
  const selectedIds = new Set();

  // Tier distribution quotas based on timeline and experience
  let quotas = [2, 6, 5, 5, 3, 3]; // defaults to 24
  if (targetQuestionCount > 24) quotas = [3, 9, 7, 7, 5, 5];
  if (targetQuestionCount >= 45) quotas = [5, 12, 10, 10, 7, 6];

  for (let t = 0; t <= 5; t++) {
    const available = tierGroups[t];
    const takeCount = Math.min(available.length, quotas[t] || 4);
    for (let i = 0; i < takeCount; i++) {
      selectedList.push(available[i]);
      selectedIds.add(available[i].question.id);
    }
  }

  // If still below target count, fill with remaining highest scored questions
  if (selectedList.length < targetQuestionCount) {
    const remaining = scoredQuestions
      .filter((sq) => !selectedIds.has(sq.question.id))
      .sort((a, b) => b.score - a.score);

    for (const item of remaining) {
      if (selectedList.length >= targetQuestionCount) break;
      selectedList.push(item);
      selectedIds.add(item.question.id);
    }
  }

  // 3. SEQUENTIAL ORDERING: Order strictly by Prerequisite Tier -> Difficulty -> Sort Order
  const diffOrder = { Beginner: 1, Easy: 2, Medium: 3, Hard: 4 };
  selectedList.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    const diffA = diffOrder[a.difficulty] || 2;
    const diffB = diffOrder[b.difficulty] || 2;
    if (diffA !== diffB) return diffA - diffB;
    return (a.question.sort_order || 0) - (b.question.sort_order || 0);
  });

  // If user requested focus topics (e.g. Arrays, Strings), ensure ALL available questions
  // of those topics are placed at the beginning of the journey, sorted in prerequisite order!
  let finalOrderedList = [];
  if (focusSlugs.length > 0) {
    const sortedFocusSlugs = [...focusSlugs].sort((a, b) => {
      const tierA = TOPIC_PREREQUISITE_TIERS[a]?.priority || 99;
      const tierB = TOPIC_PREREQUISITE_TIERS[b]?.priority || 99;
      return tierA - tierB;
    });

    const focusQuestions = [];
    const focusIds = new Set();

    for (const slug of sortedFocusSlugs) {
      const topicQs = scoredQuestions
        .filter((sq) => sq.topicSlug === slug)
        .sort((a, b) => {
          const diffA = diffOrder[a.difficulty] || 2;
          const diffB = diffOrder[b.difficulty] || 2;
          if (diffA !== diffB) return diffA - diffB;
          return (a.question.sort_order || 0) - (b.question.sort_order || 0);
        });

      for (const tq of topicQs) {
        if (!focusIds.has(tq.question.id)) {
          focusQuestions.push(tq);
          focusIds.add(tq.question.id);
        }
      }
    }

    const nonFocusQuestions = selectedList.filter((sq) => !focusIds.has(sq.question.id));
    finalOrderedList = [...focusQuestions, ...nonFocusQuestions];
  } else {
    finalOrderedList = selectedList;
  }

  // 4. DIVIDE INTO WEEK-BY-WEEK LEARNING MILESTONES
  const totalWeeks = Math.max(3, Math.min(12, Math.ceil(timelineDays / 7)));
  const itemsPerWeek = Math.ceil(finalOrderedList.length / totalWeeks);

  const weekTitles = [
    `Week 1: Algorithmic Foundations & High-Yield Arrays (${companyConfig.name} Core)`,
    `Week 2: Pointers, Searching & Hashing Patterns`,
    `Week 3: Hierarchical Structures, Binary Trees & BSTs`,
    `Week 4: Heaps, Greedy Choices & Backtracking`,
    `Week 5: Advanced Dynamic Programming & Graph Traversals`,
    `Week 6: Complex Optimization & FAANG Interview Polish`,
  ];

  const milestones = [];
  for (let w = 0; w < totalWeeks; w++) {
    const weekItems = finalOrderedList.slice(w * itemsPerWeek, (w + 1) * itemsPerWeek);
    if (weekItems.length > 0) {
      milestones.push({
        week: w + 1,
        title: weekTitles[w] || `Week ${w + 1}: Topic Mastery & Advanced Practice`,
        questionCount: weekItems.length,
        topics: Array.from(new Set(weekItems.map((wi) => wi.topicSlug))),
      });
    }
  }

  // 5. CALCULATE TARGET COMPANY ALIGNMENT SCORE
  const avgCompanyScore = finalOrderedList.reduce((acc, curr) => acc + curr.companyScore, 0) / finalOrderedList.length;
  const alignmentPercent = Math.min(98, Math.max(78, Math.round(avgCompanyScore * 100)));

  // Estimated completion date
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + timelineDays);
  const formattedTargetDate = targetDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const targetFocusSlug = primaryFocusSlug || (focusSlugs[0] || null);
  const lastFocusSlug = focusSlugs[focusSlugs.length - 1] || targetFocusSlug;
  const focusTopicMeta = targetFocusSlug ? (TOPIC_PREREQUISITE_TIERS[targetFocusSlug] || { name: targetFocusSlug }) : null;
  const nextTargetInfo = lastFocusSlug ? (TOPIC_NEXT_TARGET[lastFocusSlug] || { slug: "linked-lists", name: "Linked Lists", icon: "🔗", reason: "Next logical progression in data structures" }) : null;

  return {
    orderedQuestions: finalOrderedList.map((item, index) => ({
      question: item.question,
      topicSlug: item.topicSlug,
      sortOrder: index,
      week: Math.min(totalWeeks, Math.floor(index / itemsPerWeek) + 1),
    })),
    metadata: {
      type: 'ml_adaptive_roadmap',
      targetCompany: companyConfig.name,
      companyKey,
      experienceLevel,
      timelineDays,
      dailyHours,
      coveredTopics: Array.from(coveredSet),
      focusTopics: focusSlugs,
      focusTopic: targetFocusSlug || 'arrays',
      focusTopicName: focusTopicMeta?.name || targetFocusSlug || 'Arrays',
      nextTarget: nextTargetInfo,
      totalQuestions: finalOrderedList.length,
      alignmentScore: alignmentPercent,
      estimatedCompletionDate: formattedTargetDate,
      milestones,
      generatedAt: new Date().toISOString(),
      version: '1.2.0-ml'
    },
  };
}
