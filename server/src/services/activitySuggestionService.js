const Activity = require('../models/Activity');

const GOAL_TAG_MAP = {
  developer: ['javascript', 'python', 'coding', 'algorithms', 'web', 'backend', 'frontend'],
  govt_job: ['gk', 'reasoning', 'aptitude', 'reading', 'current_affairs'],
  research: ['reading', 'math', 'papers', 'analysis'],
  general: [],
};

/**
 * Scores activities by overlap with user interests and expanded goal tags.
 */
function scoreActivity(activity, interests, goals) {
  const interestSet = new Set((interests || []).map((s) => s.toLowerCase()));
  const goalTags = new Set();
  (goals || []).forEach((g) => {
    const key = String(g).toLowerCase().replace(/\s+/g, '_');
    (GOAL_TAG_MAP[key] || []).forEach((t) => goalTags.add(t));
    goalTags.add(key);
  });
  let score = 0;
  (activity.tags || []).forEach((tag) => {
    const t = tag.toLowerCase();
    if (interestSet.has(t)) score += 3;
    if (goalTags.has(t)) score += 2;
  });
  return score;
}

/**
 * Returns ranked activity suggestions for a user.
 */
async function suggestForUser(user, limit = 8) {
  const activities = await Activity.find().lean();
  const ranked = activities
    .map((a) => ({ ...a, _score: scoreActivity(a, user.interests, user.goals) }))
    .sort((a, b) => b._score - a._score || Math.random() - 0.5);
  return ranked.slice(0, limit).map(({ _score, ...rest }) => ({ ...rest, matchScore: _score }));
}

module.exports = { suggestForUser, GOAL_TAG_MAP };
