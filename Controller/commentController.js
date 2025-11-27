
const Comment = require('../Model/commentSchema');
const User = require('../Model/userSchema');


const getComments = async (req, res) => {
    try {
        const allComments = await Comment.find({ postId: req.params.postId })
            .sort({ createdAt: -1 });

        const topLevel = allComments.filter(c => !c.parentId);
        const replies = allComments.filter(c => c.parentId);

        const replyMap = {};
        replies.forEach(reply => {
            const parentId = reply.parentId.toString();
            if (!replyMap[parentId]) replyMap[parentId] = [];
            replyMap[parentId].push(reply);
        });

        const structuredComments = topLevel.map(comment => ({
            ...comment.toObject(),
            replies: replyMap[comment._id.toString()] || []
        }));

        res.json({ comments: structuredComments });
    } catch (err) {
        console.error("Error fetching comments:", err);
        res.status(500).json({ error: 'Failed to get comments' });
    }
};


const addComment = async (req, res) => {
    try {

        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        const newComment = new Comment({
            postId: req.params.postId,
            user: {
                _id: req.userId,
                name: user.name,
                profilePic: user.profilePic,
            },
            text: req.body.text,
            parentId: req.body.parentId || null,
        });
        const saved = await newComment.save();

        const io=req.app.get('io');
        io.emit("commentAdded",{postId:req.params.postId , comment:saved})

        res.status(201).json({ comment: saved });
    } catch (err) {
        res.status(500).json({ error: 'Failed to add comment' });
    }
};

module.exports = {
    getComments,
    addComment
};
