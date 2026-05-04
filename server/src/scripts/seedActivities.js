/**
 * Seeds sample Activity documents. Run: npm run seed (from server/)
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Activity = require('../models/Activity');

const samples = [
  {
    title: 'Two-sum variant practice',
    type: 'coding_practice',
    difficulty: 'intermediate',
    description: 'Solve 3 array pair problems in 45 minutes.',
    tags: ['javascript', 'algorithms', 'developer'],
    durationMinutes: 45,
  },
  {
    title: 'Read one technical blog',
    type: 'reading',
    difficulty: 'beginner',
    description: 'Pick a topic from distributed systems or web performance.',
    tags: ['reading', 'backend', 'research'],
    durationMinutes: 25,
  },
  {
    title: 'Aptitude speed drill',
    type: 'quiz',
    difficulty: 'beginner',
    description: '20 mixed quantitative + logical reasoning questions.',
    tags: ['aptitude', 'reasoning', 'govt_job'],
    durationMinutes: 30,
  },
  {
    title: 'Mini task: summarize lecture notes',
    type: 'mini_task',
    difficulty: 'beginner',
    description: 'Turn last class notes into 5 bullet takeaways.',
    tags: ['general', 'reading'],
    durationMinutes: 20,
  },
  {
    title: 'Python data structures warm-up',
    type: 'coding_practice',
    difficulty: 'beginner',
    description: 'Implement stack/queue from scratch.',
    tags: ['python', 'developer'],
    durationMinutes: 35,
  },
  {
    title: 'Current affairs flash cards',
    type: 'quiz',
    difficulty: 'intermediate',
    description: 'Review 15 headlines from this week.',
    tags: ['gk', 'current_affairs', 'govt_job'],
    durationMinutes: 20,
  },
];

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smart_curriculum');
  await Activity.deleteMany({ title: { $in: samples.map((s) => s.title) } });
  await Activity.insertMany(samples);
  console.log('Seeded activities:', samples.length);
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
