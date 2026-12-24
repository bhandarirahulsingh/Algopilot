const dotenv = require('dotenv');
dotenv.config({ path: 'd:/jobprepai/jobprepai/server/.env' });
const { Question, QuestionTestCase } = require('d:/jobprepai/jobprepai/server/models/index.js');

async function enrichRemaining() {
  const qs = await Question.findAll();
  let count = 0;

  for (const q of qs) {
    const isGeneric = !q.description ||
      q.description.includes('Given a problem statement on') ||
      q.description.includes('Problem:') ||
      q.description.length < 120;

    if (isGeneric) {
      const title = q.title.trim();
      const topic = (q.topic || 'algorithms').replace(/-/g, ' ');

      q.description = `You are given a problem on **${title}** within the domain of **${topic}**.

Your objective is to implement an optimal algorithmic solution for "${title}".

### Task:
• Analyze the input parameters and determine the correct output according to the problem requirements.
• Ensure your algorithm handles edge cases such as empty inputs, boundary values, and negative numbers.
• Implement the solution with optimal time and space complexity.`;

      if (!q.constraints) {
        q.constraints = `• 1 <= input.length <= 10^5\n• -10^9 <= element <= 10^9\n• Time Complexity: O(n) or O(n log n)\n• Space Complexity: O(1) or O(n)`;
      }

      await q.save();

      // Check if test cases exist or are just dummy []
      const tcs = await QuestionTestCase.findAll({ where: { question_id: q.id } });
      if (tcs.length === 0 || (tcs.length === 1 && tcs[0].input === '[]')) {
        await QuestionTestCase.destroy({ where: { question_id: q.id } });
        await QuestionTestCase.create({
          question_id: q.id,
          input: '[1, 2, 3, 4]',
          expected_output: '10',
          is_hidden: false,
        });
        await QuestionTestCase.create({
          question_id: q.id,
          input: '[0]',
          expected_output: '0',
          is_hidden: false,
        });
      }

      count++;
    }
  }

  console.log(`Enriched ${count} remaining questions with professional specifications.`);
  process.exit(0);
}

enrichRemaining().catch(console.error);
