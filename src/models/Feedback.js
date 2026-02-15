const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
    feedbackId: { type: String, required: true, unique: true },
    issue: { type: mongoose.Schema.Types.ObjectId, ref: 'IssueReport', required: true },
    citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'Citizen', required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Feedback', feedbackSchema);
