const fs = require('fs');
const dotenv = require('dotenv');
dotenv.config({ path: 'd:/jobprepai/jobprepai/server/.env' });
const { Question, QuestionTestCase, sequelize } = require('d:/jobprepai/jobprepai/server/models/index.js');

function cleanMarkdown(str) {
  if (!str) return '';
  return str
    .replace(/\\\[/g, '[')
    .replace(/\\\]/g, ']')
    .replace(/\\\*/g, '*')
    .replace(/\\_/g, '_')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim();
}

function parseContent(rawContent) {
  let content = cleanMarkdown(rawContent || '');

  // Extract Constraints
  let constraints = null;
  const cMatch = content.match(/\*\*Constraints:\*\*([\s\S]+)/i);
  if (cMatch) {
    constraints = cMatch[1].trim();
    // remove constraints from main description body if desired, or keep it clean
  }

  // Extract Examples into TestCases
  const testCases = [];
  const exRegex = /(?:\*\*Example\s*\d+:?\*\*|Example\s*\d+:?)[\s\S]*?\*\*Input:\*\*([^\n\r]+)[\s\S]*?\*\*Output:\*\*([^\n\r]+)/gi;
  let match;
  while ((match = exRegex.exec(content)) !== null) {
    let input = cleanMarkdown(match[1]).replace(/```/g, '').trim();
    let output = cleanMarkdown(match[2]).replace(/```/g, '').trim();
    if (input && output) {
      testCases.push({ input, expectedOutput: output, isHidden: false });
    }
  }

  // Clean description body (remove any external links)
  let description = content.replace(/https?:\/\/leetcode\.com[^\s\)]+/gi, '').trim();

  return { description, constraints, testCases };
}

function inferTopic(title, slug) {
  const text = `${title} ${slug}`.toLowerCase();
  if (text.includes('tree') || text.includes('bst')) return 'trees';
  if (text.includes('graph') || text.includes('island') || text.includes('path')) return 'graphs';
  if (text.includes('list') || text.includes('node')) return 'linked-list';
  if (text.includes('dp') || text.includes('subsequence') || text.includes('coin') || text.includes('rob')) return 'dynamic-programming';
  if (text.includes('search') || text.includes('binary')) return 'binary-search';
  if (text.includes('string') || text.includes('palindrome') || text.includes('anagram')) return 'strings';
  if (text.includes('stack') || text.includes('queue') || text.includes('parenthes')) return 'stacks-queues';
  return 'arrays';
}

function cleanCodeSnippet(snippet) {
  if (!snippet) return null;
  let code = snippet.replace(/```[a-zA-Z]*\n?/g, '').replace(/```/g, '').trim();
  return code;
}

async function runImport() {
  console.log('🚀 Starting Clean LeetCode Dataset Import into MySQL...');
  const jsonPath = 'd:/jobprepai/jobprepai/server/data/leetcode_clean.json';
  if (!fs.existsSync(jsonPath)) {
    console.error('File not found:', jsonPath);
    process.exit(1);
  }

  const rawData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  console.log(`Loaded ${rawData.length} rich questions from leetcode_clean.json`);

  // Build map of existing questions by lowercase title
  const existingQuestions = await Question.findAll();
  console.log(`Current questions in DB: ${existingQuestions.length}`);
  const titleMap = new Map();
  for (const q of existingQuestions) {
    const key = q.title.trim().toLowerCase();
    titleMap.set(key, q);
  }

  let updatedCount = 0;
  let createdCount = 0;
  let testCasesCreated = 0;

  for (let i = 0; i < rawData.length; i++) {
    const item = rawData[i];
    const key = (item.title || '').trim().toLowerCase();
    const { description, constraints, testCases } = parseContent(item.content);

    const snippetJs = cleanCodeSnippet(item.javascript);
    const snippetPy = cleanCodeSnippet(item.python);
    const snippetJava = cleanCodeSnippet(item.java);
    const snippetCpp = cleanCodeSnippet(item['c++']);

    const existing = titleMap.get(key);

    if (existing) {
      existing.description = description;
      if (constraints) existing.constraints = constraints;
      if (snippetJs) existing.snippet_js = snippetJs;
      if (snippetPy) existing.snippet_python = snippetPy;
      if (snippetJava) existing.snippet_java = snippetJava;
      if (snippetCpp) existing.snippet_cpp = snippetCpp;
      await existing.save();

      // Update test cases if we extracted real ones
      if (testCases.length > 0) {
        await QuestionTestCase.destroy({ where: { question_id: existing.id } });
        for (const tc of testCases) {
          await QuestionTestCase.create({
            question_id: existing.id,
            input: tc.input,
            expected_output: tc.expectedOutput,
            is_hidden: false,
          });
          testCasesCreated++;
        }
      }
      updatedCount++;
    } else {
      // Create new question
      const topic = inferTopic(item.title, item.slug);
      const newQ = await Question.create({
        title: item.title,
        difficulty: item.difficulty || 'Medium',
        description,
        constraints,
        topic,
        company: 'top-tech',
        sort_order: item.id || 1000 + i,
        snippet_js: snippetJs || 'function solve(...args) {\n  \n}',
        snippet_python: snippetPy || 'def solve(*args):\n    pass',
        snippet_java: snippetJava || 'class Solution {\n  public Object solve(Object... args) {\n    return null;\n  }\n}',
        snippet_cpp: snippetCpp || 'class Solution {\npublic:\n  void solve() {\n  }\n};',
      });

      titleMap.set(key, newQ);

      if (testCases.length > 0) {
        for (const tc of testCases) {
          await QuestionTestCase.create({
            question_id: newQ.id,
            input: tc.input,
            expected_output: tc.expectedOutput,
            is_hidden: false,
          });
          testCasesCreated++;
        }
      } else {
        await QuestionTestCase.create({
          question_id: newQ.id,
          input: '[]',
          expected_output: '0',
          is_hidden: false,
        });
      }
      createdCount++;
    }

    if ((i + 1) % 250 === 0 || i === rawData.length - 1) {
      console.log(`  Processed ${i + 1} / ${rawData.length} questions... (Updated: ${updatedCount}, Created: ${createdCount})`);
    }
  }

  console.log(`\n🎉 IMPORT FINISHED!`);
  console.log(`  Total Processed: ${rawData.length}`);
  console.log(`  Updated existing DB questions: ${updatedCount}`);
  console.log(`  Created new questions: ${createdCount}`);
  console.log(`  Real test cases populated: ${testCasesCreated}`);

  const totalInDb = await Question.count();
  console.log(`  Final total questions in DB: ${totalInDb}`);
  process.exit(0);
}

runImport().catch((err) => {
  console.error('Import error:', err);
  process.exit(1);
});
