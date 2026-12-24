const dotenv = require('dotenv');
dotenv.config({ path: 'd:/jobprepai/jobprepai/server/.env' });
const { Question, sequelize } = require('d:/jobprepai/jobprepai/server/models/index.js');

async function removeCompanyNames() {
  console.log('Removing company names from all coding questions in DB...');
  const [result] = await sequelize.query('UPDATE questions SET company = NULL');
  console.log('Successfully updated questions table: company set to NULL.');
  process.exit(0);
}

removeCompanyNames().catch(console.error);
