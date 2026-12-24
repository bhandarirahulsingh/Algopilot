const dotenv = require('dotenv');
dotenv.config({ path: 'd:/jobprepai/jobprepai/server/.env' });
const { User, UserRoadmap, Question } = require('d:/jobprepai/jobprepai/server/models/index.js');

async function inspectUserRoadmap() {
  const users = await User.findAll({ limit: 5 });
  console.log('Users found:', users.map(u => ({ id: u.id, name: u.name, email: u.email })));

  for (const u of users) {
    const roadmap = await UserRoadmap.findAll({
      where: { user_id: u.id },
      include: [{ model: Question, as: 'questionData' }],
      order: [['sort_order', 'ASC']],
    });
    console.log(`User ${u.id} (${u.name}) has ${roadmap.length} roadmap items:`);
    roadmap.forEach(r => {
      console.log(`  Step ${r.sort_order}: [${r.questionData?.id}] ${r.questionData?.title} (${r.status}) - ${r.questionData?.description?.slice(0, 60)}...`);
    });
  }
  process.exit();
}
inspectUserRoadmap().catch(console.error);
