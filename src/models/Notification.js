const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    notificationId: { type: String, required: true, unique: true },
    citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'Citizen', required: true },
    issue: { type: mongoose.Schema.Types.ObjectId, ref: 'IssueReport' },
    message: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
