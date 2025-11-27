const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    dob: {
        type: Date,
        required: true,
    },

    profilePic: {
        original: { type: String, default: "" },
        hundred: { type: String, default: "" },
        twofifty: { type: String, default: "" },
        fourfifty: { type: String, default: "" },
    },


}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);
