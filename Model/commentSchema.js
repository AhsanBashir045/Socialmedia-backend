
// const mongoose = require('mongoose');

// const commentSchema = new mongoose.Schema({
//   postId: {
//     type: mongoose.Schema.Types.ObjectId,
//     required: true,
//     ref: 'Post'
//   },
//   user: {
//     _id: mongoose.Schema.Types.ObjectId,
//     name: String,
//     profilePic: String
//   },
//   text: {
//     type: String,
//     required: true
//   },
//   createdAt: {
//     type: Date,
//     default: Date.now
//   }
// });

// module.exports = mongoose.model('Comment', commentSchema);


const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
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
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
    default: null, // null = top-level comment
  },
}, { timestamps: true });

module.exports = mongoose.model('Comment', commentSchema);
