#!/usr/bin/env python3
"""
ML Personalized Roadmap Recommendation Engine using Scikit-Learn
Algorithm: K-Nearest Neighbors (k-NN) & Cosine Similarity Multi-Feature Scoring
"""

import sys
import json
import numpy as np
from sklearn.neighbors import NearestNeighbors
from sklearn.metrics.pairwise import cosine_similarity

# Prerequisite DAG Tiers
TOPIC_PREREQUISITE_TIERS = {
    "programming-basics": 0,
    "time-and-space-complexity": 0,
    "arrays": 1,
    "strings": 1,
    "searching": 1,
    "sorting": 1,
    "linked-lists": 2,
    "stacks": 2,
    "queues": 2,
    "hashing": 2,
    "recursion": 3,
    "binary-search": 3,
    "trees": 3,
    "binary-search-trees": 3,
    "heaps": 4,
    "backtracking": 4,
    "greedy-algorithms": 4,
    "graphs": 5,
    "dynamic-programming": 5,
    "tries": 5,
    "bit-manipulation": 5,
}

ALL_TOPICS = [
    "arrays", "strings", "linked-lists", "binary-search", "trees",
    "stacks", "queues", "hashing", "recursion", "sorting", "searching",
    "dynamic-programming", "graphs", "heaps", "backtracking", "greedy-algorithms",
    "tries", "bit-manipulation", "programming-basics", "time-and-space-complexity"
]

TOPIC_NEXT_TARGET = {
    "arrays": {"slug": "linked-lists", "name": "Linked Lists", "icon": "🔗", "reason": "You mastered continuous indexing & two-pointer tricks! Now master dynamic pointer manipulation and node-based chains."},
    "strings": {"slug": "linked-lists", "name": "Linked Lists", "icon": "🔗", "reason": "Great string handling skills! Next up is dynamic pointer nodes and linked structures."},
    "linked-lists": {"slug": "stacks", "name": "Stacks & Queues", "icon": "🥞", "reason": "Pointer fundamentals conquered! Time to master LIFO/FIFO evaluation and monotonic stacks."},
    "stacks": {"slug": "binary-search", "name": "Binary Search", "icon": "🔍", "reason": "Stack structures mastered! Level up to logarithmic divide-and-conquer searching."},
    "queues": {"slug": "binary-search", "name": "Binary Search", "icon": "🔍", "reason": "Queue traversal conquered! Proceed to logarithmic divide-and-conquer binary search."},
    "binary-search": {"slug": "trees", "name": "Trees & Binary Trees", "icon": "🌳", "reason": "Binary search mastered! Step into hierarchical branching tree traversals."},
    "trees": {"slug": "heaps", "name": "Heaps & Priority Queues", "icon": "⛰️", "reason": "Hierarchical trees conquered! Learn priority heap ordering and greedy extraction."},
    "heaps": {"slug": "graphs", "name": "Graphs", "icon": "🕸️", "reason": "Priority queues mastered! Advance into cyclic graphs, BFS, DFS, and topological sorting."},
    "graphs": {"slug": "dynamic-programming", "name": "Dynamic Programming", "icon": "⚡", "reason": "Graph state-space mastered! Tackle overlapping subproblems and optimal substructures."},
    "dynamic-programming": {"slug": "backtracking", "name": "Backtracking & Recursion", "icon": "🔄", "reason": "DP conquered! Learn complete state search and pruning with backtracking."},
}

DIFFICULTY_MAP = {
    "Beginner": 0.15,
    "Easy": 0.35,
    "Medium": 0.65,
    "Hard": 0.95,
}

DIFFICULTY_TARGETS = {
    "beginner": 0.25,
    "intermediate": 0.55,
    "advanced": 0.85,
}

COMPANY_WEIGHTS = {
    "google": {
        "graphs": 0.98, "trees": 0.95, "dynamic-programming": 0.95,
        "binary-search": 0.90, "arrays": 0.88, "heaps": 0.85,
        "recursion": 0.82, "tries": 0.80, "backtracking": 0.78, "strings": 0.75
    },
    "amazon": {
        "trees": 0.96, "arrays": 0.95, "strings": 0.92,
        "dynamic-programming": 0.90, "linked-lists": 0.88, "binary-search": 0.88,
        "graphs": 0.85, "heaps": 0.85, "hashing": 0.85
    },
    "microsoft": {
        "linked-lists": 0.96, "strings": 0.95, "trees": 0.94,
        "arrays": 0.92, "dynamic-programming": 0.88, "graphs": 0.85,
        "binary-search": 0.85, "stacks": 0.80
    },
    "meta": {
        "trees": 0.98, "graphs": 0.96, "arrays": 0.94,
        "binary-search": 0.92, "strings": 0.90, "recursion": 0.88,
        "dynamic-programming": 0.85
    }
}

def normalize_topic(t):
    if not t:
        return "arrays"
    s = str(t).lower().strip().replace(" ", "-").replace("_", "-")
    if "array" in s: return "arrays"
    if "string" in s: return "strings"
    if "linked" in s or "ll" in s: return "linked-lists"
    if "stack" in s: return "stacks"
    if "queue" in s: return "queues"
    if "tree" in s: return "trees"
    if "search" in s: return "binary-search"
    if "graph" in s: return "graphs"
    if "dp" in s or "dynamic" in s: return "dynamic-programming"
    if "heap" in s: return "heaps"
    if "hash" in s: return "hashing"
    if "sort" in s: return "sorting"
    return s

def build_question_vector(q, target_company, weak_topics, focus_topics):
    """
    Constructs a multidimensional feature vector for a question:
    [
      difficulty_score,
      prerequisite_tier_normalized,
      company_affinity,
      weakness_penalty_boost,
      focus_topic_match,
      topic_onehot_0 ... topic_onehot_N
    ]
    """
    topic_slug = normalize_topic(q.get("topic"))
    diff_val = DIFFICULTY_MAP.get(q.get("difficulty"), 0.35)
    tier_val = TOPIC_PREREQUISITE_TIERS.get(topic_slug, 1) / 5.0

    comp_weights = COMPANY_WEIGHTS.get(target_company.lower(), COMPANY_WEIGHTS["google"])
    comp_affinity = comp_weights.get(topic_slug, 0.65)
    if str(q.get("company", "")).lower() == target_company.lower():
        comp_affinity = 1.0

    weakness_boost = 1.0 if topic_slug in weak_topics else 0.5
    focus_match = 1.0 if topic_slug in focus_topics else 0.2

    topic_onehot = [1.0 if topic_slug == t else 0.0 for t in ALL_TOPICS]

    return [diff_val, tier_val, comp_affinity, weakness_boost, focus_match] + topic_onehot

def build_user_target_vector(experience_level, target_company, weak_topics, focus_topics):
    """
    Constructs the ideal target feature vector for the user
    """
    target_diff = DIFFICULTY_TARGETS.get(experience_level.lower(), 0.55)
    target_tier = 0.2 if experience_level.lower() == "beginner" else (0.5 if experience_level.lower() == "intermediate" else 0.8)
    target_comp = 0.95
    target_weakness = 1.0
    target_focus = 1.0

    topic_target = []
    for t in ALL_TOPICS:
        if t in focus_topics:
            topic_target.append(1.0)
        elif t in weak_topics:
            topic_target.append(0.8)
        else:
            topic_target.append(0.1)

    return [target_diff, target_tier, target_comp, target_weakness, target_focus] + topic_target

def recommend_roadmap(input_data):
    questions = input_data.get("allQuestions", [])
    if not questions:
        return {"error": "No questions provided"}

    experience_level = input_data.get("experienceLevel", "Beginner")
    target_company = input_data.get("targetCompany", "google")
    timeline_days = int(input_data.get("timelineDays", 30))
    focus_topics_raw = input_data.get("focusTopics", [])
    if isinstance(focus_topics_raw, str):
        focus_topics_raw = [s.strip() for s in focus_topics_raw.split(",") if s.strip()]
    focus_topics = [normalize_topic(t) for t in focus_topics_raw]
    if not focus_topics:
        focus_topics = ["arrays"]

    user_history = input_data.get("userHistory", {})
    weak_topics = [normalize_topic(t) for t in user_history.get("weakTopics", [])]

    # 1. Feature Matrix Extraction
    X = np.array([
        build_question_vector(q, target_company, weak_topics, focus_topics)
        for q in questions
    ])

    user_vector = np.array([
        build_user_target_vector(experience_level, target_company, weak_topics, focus_topics)
    ])

    # 2. Fit K-Nearest Neighbors Model with Cosine Metric
    n_samples = len(questions)
    k_neighbors = min(n_samples, max(24, int(timeline_days * 0.8)))
    
    knn = NearestNeighbors(n_neighbors=k_neighbors, metric="cosine", algorithm="brute")
    knn.fit(X)

    # 3. Predict Nearest Neighbors & Cosine Similarities
    distances, indices = knn.kneighbors(user_vector)
    # Cosine distance = 1 - cosine_similarity => similarity = 1 - distance
    similarities = 1.0 - distances[0]
    neighbor_indices = indices[0]

    # 4. Filter and Sequence Selected Questions
    selected_items = []
    seen_ids = set()

    for idx, sim in zip(neighbor_indices, similarities):
        q = questions[idx]
        qid = q.get("id")
        if qid in seen_ids:
            continue
        seen_ids.add(qid)

        topic_slug = normalize_topic(q.get("topic"))
        tier = TOPIC_PREREQUISITE_TIERS.get(topic_slug, 1)
        diff_order = {"Beginner": 1, "Easy": 2, "Medium": 3, "Hard": 4}.get(q.get("difficulty"), 2)

        selected_items.append({
            "question": q,
            "topicSlug": topic_slug,
            "tier": tier,
            "diffOrder": diff_order,
            "mlSimilarity": float(sim),
            "isFocus": 1 if topic_slug in focus_topics else 0,
            "sortOrder": q.get("sort_order", 0)
        })

    # Prioritize user's focus topics first, then sort by Tier -> Difficulty -> Sort Order
    selected_items.sort(
        key=lambda item: (-item["isFocus"], item["tier"], item["diffOrder"], -item["mlSimilarity"], item["sortOrder"])
    )

    # 5. Build Ordered Roadmap Result
    total_weeks = max(3, min(12, int(np.ceil(timeline_days / 7))))
    items_per_week = int(np.ceil(len(selected_items) / total_weeks))

    ordered_questions = []
    for idx, item in enumerate(selected_items):
        ordered_questions.append({
            "question": item["question"],
            "topicSlug": item["topicSlug"],
            "sortOrder": idx,
            "week": min(total_weeks, (idx // items_per_week) + 1),
            "mlConfidence": round(item["mlSimilarity"] * 100, 1)
        })

    avg_sim = float(np.mean([item["mlSimilarity"] for item in selected_items])) if selected_items else 0.85
    alignment_percent = min(99, max(80, int(avg_sim * 100)))

    # Milestones
    week_titles = [
        "Week 1: Algorithmic Foundations & Core Arrays",
        "Week 2: Pointers, Searching & Hashing Patterns",
        "Week 3: Hierarchical Structures & Binary Trees",
        "Week 4: Heaps, Greedy Choices & Backtracking",
        "Week 5: Advanced Dynamic Programming & Graphs",
        "Week 6: Complex Optimization & FAANG Mastery"
    ]
    milestones = []
    for w in range(total_weeks):
        w_items = [q for q in ordered_questions if q["week"] == w + 1]
        if w_items:
            milestones.append({
                "week": w + 1,
                "title": week_titles[w] if w < len(week_titles) else f"Week {w + 1}: Topic Mastery & Advanced Practice",
                "questionCount": len(w_items),
                "topics": list(set([item["topicSlug"] for item in w_items]))
            })

    primary_focus = focus_topics[0] if focus_topics else "arrays"
    last_focus = focus_topics[-1] if focus_topics else primary_focus
    next_target = TOPIC_NEXT_TARGET.get(last_focus, {"slug": "linked-lists", "name": "Linked Lists", "icon": "🔗", "reason": "Next logical progression in data structures"})

    return {
        "orderedQuestions": ordered_questions,
        "metadata": {
            "modelName": "Scikit-Learn K-Nearest Neighbors (k-NN) Engine",
            "modelType": "Unsupervised Multi-Feature Cosine Similarity Recommender",
            "version": "2.0.0-sklearn",
            "targetCompany": target_company.title(),
            "experienceLevel": experience_level,
            "timelineDays": timeline_days,
            "focusTopic": primary_focus,
            "focusTopics": focus_topics,
            "focusTopicName": primary_focus.replace("-", " ").title(),
            "nextTarget": next_target,
            "totalQuestions": len(ordered_questions),
            "alignmentScore": alignment_percent,
            "averageCosineSimilarity": round(avg_sim, 4),
            "featuresUsed": [
                "Difficulty Mapping [Beginner -> Hard]",
                "Prerequisite DAG Topological Tiers [Tier 0 -> Tier 5]",
                "Target Company Frequency Affinity Weights",
                "User Error / Weakness History Boost",
                "Focus Topic Alignment Vector",
                "One-Hot Topic Category Encoding (20 classes)"
            ],
            "milestones": milestones
        }
    }

if __name__ == "__main__":
    try:
        raw_input = sys.stdin.read()
        if not raw_input.strip():
            print(json.dumps({"error": "Empty input"}))
            sys.exit(1)

        data = json.loads(raw_input)
        result = recommend_roadmap(data)
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)
