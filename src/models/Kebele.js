const mongoose = require('mongoose');

const kebeleSchema = new mongoose.Schema({
    kebeleId: { type: String, required: true, unique: true },
    kebeleName: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Kebele', kebeleSchema);
