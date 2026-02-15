const mongoose = require('mongoose');

const urgencyVoteSchema = new mongoose.Schema({
    voteId: { type: String, required: true, unique: true },
    issue: { type: mongoose.Schema.Types.ObjectId, ref: 'IssueReport', required: true },
    citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'Citizen', required: true }
}, { timestamps: true });

module.exports = mongoose.model('UrgencyVote', urgencyVoteSchema);
