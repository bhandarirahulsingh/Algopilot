import dotenv from "dotenv";
dotenv.config();

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";
import { Question, QuestionTestCase, DsaTopic, sequelize } from "../models/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, "../data");

function normalizeTopic(raw) {
  if (!raw) return "arrays";
  const s = raw.toString().toLowerCase().trim().replace(/[\s_]+/g, "-");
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
  if (s.includes("greedy")) return "greedy-algorithms";
  if (s.includes("trie")) return "tries";
  if (s.includes("bit")) return "bit-manipulation";
  return "arrays";
}

function normalizeDifficulty(raw) {
  if (!raw) return "Easy";
  const s = raw.toString().toLowerCase().trim();
  if (s.includes("hard")) return "Hard";
  if (s.includes("med")) return "Medium";
  if (s.includes("beg")) return "Beginner";
  return "Easy";
}

function generateDefaultSnippets(title) {
  const funcName = "solve";
  return {
    snippet_js: `function ${funcName}(...args) {\n  // Write your solution here\n  \n}`,
    snippet_python: `def ${funcName}(*args):\n    # Write your solution here\n    pass`,
    snippet_java: `class Solution {\n    public static Object ${funcName}(Object... args) {\n        // Write your solution here\n        return null;\n    }\n}`,
    snippet_cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    void ${funcName}() {\n        // Write your solution here\n    }\n};`,
  };
}

async function runImport() {
  console.log("=================================================");
  console.log("  📦 DSA QUESTION BANK DATASET IMPORTER          ");
  console.log("=================================================");

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const files = fs.readdirSync(DATA_DIR);
  // Find Leetcode.csv or any .csv file first
  let csvFile = files.find((f) => f.toLowerCase().endsWith(".csv"));
  let jsonFile = files.find((f) => f.toLowerCase().endsWith(".json") && f !== "questions_sample.json");

  let targetJson = null;

  if (csvFile) {
    console.log(`📄 Found CSV dataset: ${csvFile}`);
    console.log(`⚙️  Converting ${csvFile} to standardized JSON using Python pandas...`);
    const csvPath = path.join(DATA_DIR, csvFile);
    const convertedPath = path.join(DATA_DIR, "leetcode_converted.json");

    try {
      execSync(`python -c "import pandas as pd; df = pd.read_csv(r'${csvPath}'); df.to_json(r'${convertedPath}', orient='records')"`);
      targetJson = convertedPath;
      console.log(`✅ Converted successfully to JSON!`);
    } catch (err) {
      console.error("❌ Python CSV conversion error:", err.message);
      if (jsonFile) targetJson = path.join(DATA_DIR, jsonFile);
    }
  } else if (jsonFile) {
    targetJson = path.join(DATA_DIR, jsonFile);
  }

  if (!targetJson || !fs.existsSync(targetJson)) {
    console.log("❌ No valid dataset file found in server/data/!");
    return;
  }

  console.log(`📖 Reading dataset from: ${targetJson}`);
  const rawData = fs.readFileSync(targetJson, "utf-8");
  const items = JSON.parse(rawData);

  console.log(`🔍 Total items in raw dataset: ${items.length}`);

  // Fetch all existing question titles from DB into a Set for fast O(1) deduplication
  const existingQuestions = await Question.findAll({ attributes: ["id", "title"] });
  const existingTitleMap = new Map();
  existingQuestions.forEach((q) => existingTitleMap.set(q.title.trim().toLowerCase(), q.id));

  console.log(`💾 Existing questions in DB: ${existingTitleMap.size}`);

  const toCreateQuestions = [];
  const topicStats = {};

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const rawTitle = (item.Title || item.title || item.name || "").toString().trim();
    if (!rawTitle) continue;

    // Filter for algorithms or general questions
    const category = (item.Category || item.category || "Algorithms").toString();
    if (category !== "Algorithms" && category !== "Algorithm") {
      continue; // Skip SQL/Pandas questions to keep pure DSA
    }

    const titleLower = rawTitle.toLowerCase();
    if (existingTitleMap.has(titleLower)) {
      continue; // Skip duplicate to avoid overwriting existing
    }

    const rawTopic = (item.Topics || item.topic || item.category || "Array").toString();
    const primaryTopic = rawTopic.split(",")[0].trim();
    const topicSlug = normalizeTopic(primaryTopic);

    const diff = normalizeDifficulty(item.Difficulty || item.difficulty || "Easy");
    const link = item.Link || item.link || "";
    const desc = item.description || `Problem: ${rawTitle}\n\nTopics: ${rawTopic}\nDifficulty: ${diff}${link ? `\n\nLeetCode Link: ${link}` : ""}`;

    const defaultSnippets = generateDefaultSnippets(rawTitle);

    toCreateQuestions.push({
      title: rawTitle,
      difficulty: diff,
      description: desc,
      constraints: item.constraints || null,
      hints: item.hints ? (Array.isArray(item.hints) ? item.hints.join("\n") : item.hints.toString()) : null,
      company: "google",
      topic: topicSlug,
      sort_order: i + 1,
      snippet_js: item.snippet_js || defaultSnippets.snippet_js,
      snippet_python: item.snippet_python || defaultSnippets.snippet_python,
      snippet_java: item.snippet_java || defaultSnippets.snippet_java,
      snippet_cpp: item.snippet_cpp || defaultSnippets.snippet_cpp,
    });

    topicStats[topicSlug] = (topicStats[topicSlug] || 0) + 1;
    existingTitleMap.set(titleLower, -1); // Mark as queued
  }

  console.log(`🚀 New unique DSA questions to insert: ${toCreateQuestions.length}`);

  // Bulk insert in chunks of 250
  const CHUNK_SIZE = 250;
  let totalInserted = 0;

  for (let i = 0; i < toCreateQuestions.length; i += CHUNK_SIZE) {
    const chunk = toCreateQuestions.slice(i, i + CHUNK_SIZE);
    const createdList = await Question.bulkCreate(chunk);

    // Create test cases for each created question
    const tcList = createdList.map((q) => ({
      question_id: q.id,
      input: "[]",
      expected_output: "0",
      is_hidden: false,
    }));
    await QuestionTestCase.bulkCreate(tcList);

    totalInserted += createdList.length;
    process.stdout.write(`⏳ Inserted ${totalInserted} / ${toCreateQuestions.length} questions...\r`);
  }

  const finalTotal = await Question.count();

  console.log("\n-------------------------------------------------");
  console.log(`🎉 DATASET IMPORT COMPLETED SUCCESSFULLY!`);
  console.log(`   - Newly imported questions: ${totalInserted}`);
  console.log(`   - Total questions now in MySQL DB: ${finalTotal}`);
  console.log("\n📊 New Questions Added per DSA Topic:");
  Object.entries(topicStats)
    .sort((a, b) => b[1] - a[1])
    .forEach(([t, count]) => {
      console.log(`   • ${t.padEnd(24)}: ${count} questions`);
    });
  console.log("=================================================\n");
  process.exit(0);
}

runImport().catch((err) => {
  console.error("❌ Fatal Error during dataset import:", err);
  process.exit(1);
});
