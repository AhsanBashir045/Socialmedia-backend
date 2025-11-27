const Reply = require('../Model/replySchema');
const User = require('../Model/userSchema')

const getReplies = async (req, res) => {
  try {
    const replies = await Reply.find({ commentId: req.params.commentId }).sort({ createdAt: 1 }); // oldest first
    res.json({ replies });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get replies' });
  }
};


const addReply = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const newReply = new Reply({
      commentId: req.params.commentId,
      user: {
        _id: req.userId,
        name: user.name,
        profilePic: user.profilePic,
      },
      text: req.body.text,
    });

    const savedReply = await newReply.save();

    const io=req.app.get('io');
    io.emit('replyAdded',{commentId : req.params.commentId , reply: savedReply})
    
    res.status(201).json({ reply: savedReply });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add reply' });
  }
};


module.exports={
    addReply,
    getReplies
}