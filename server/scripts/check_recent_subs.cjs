const { CodeSubmission, Question } = require('d:/jobprepai/jobprepai/server/models');

async function checkRecentSubmissions() {
  const subs = await CodeSubmission.findAll({
    limit: 10,
    order: [['id', 'DESC']],
    include: [{ model: Question, as: 'question' }]
  });
  console.log(`Found ${subs.length} recent submissions:`);
  subs.forEach(s => {
    console.log(`ID: ${s.id} | Q: ${s.question_id} (${s.question?.title}) | Lang: ${s.language} | Status: ${s.status}`);
    console.log(`Code snippet (first 100 chars): ${s.code?.slice(0, 100)}...`);
  });
}

checkRecentSubmissions().then(() => process.exit(0));
