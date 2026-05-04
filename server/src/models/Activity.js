const mongoose = require('mongoose');

const ACTIVITY_TYPES = ['coding_practice', 'reading', 'quiz', 'mini_task'];

const activitySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ACTIVITY_TYPES, required: true },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    description: { type: String, default: '' },
    /** Match against User.interests / goals for suggestions */
    tags: [{ type: String, trim: true }],
    durationMinutes: { type: Number, default: 30 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Activity', activitySchema);
module.exports.ACTIVITY_TYPES = ACTIVITY_TYPES;
