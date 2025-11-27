
const mongoose = require('mongoose');

const ReplySchema = new mongoose.Schema({
  commentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
    required: true,
  },
  user: {
    _id: mongoose.Schema.Types.ObjectId,
    name: String,
    profilePic: String,
  },
  text: {
    type: String,
    required: true,
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Reply', ReplySchema);
