const mongoose = require('mongoose');

const reportedPostSchema = new mongoose.Schema({
    reportId: { type: String, required: true, unique: true },
    issue: { type: mongoose.Schema.Types.ObjectId, ref: 'IssueReport', required: true },
    citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'Citizen', required: true },
    reason: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('ReportedPost', reportedPostSchema);
