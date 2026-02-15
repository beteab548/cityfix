const mongoose = require('mongoose');

const issueReportSchema = new mongoose.Schema({
    issueId: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    imageURL: { type: String },
    gpsLocation: { type: String },
    kebele: { type: mongoose.Schema.Types.ObjectId, ref: 'Kebele', required: true },
    status: {
        type: String,
        enum: ['pending', 'in-progress', 'resolved', 'closed'],
        default: 'pending'
    },
    citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'Citizen', required: true }
}, { timestamps: true });

module.exports = mongoose.model('IssueReport', issueReportSchema);
