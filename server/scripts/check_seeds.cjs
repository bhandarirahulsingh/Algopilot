const fs = require('fs');
['seedDSA.js', 'seedQuestions.js', 'seedAllTopicsAndQuestions.js'].forEach(f => {
  const p = 'd:/jobprepai/jobprepai/server/scripts/' + f;
  if (fs.existsSync(p)) {
    console.log(f, (fs.readFileSync(p, 'utf8').match(/title:\s*["']/g) || []).length);
  }
});
