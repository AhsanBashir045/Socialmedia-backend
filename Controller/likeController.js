const Like = require('../Model/likeSchema'); // import new model

const toggleLike = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.userId;

    const existingLike = await Like.findOne({ postId, userId });

    if (existingLike) {
      await existingLike.deleteOne();
      const likeCount = await Like.countDocuments({ postId });
      return res.status(200).json({ liked: false, likeCount });
    } else {
      await Like.create({ postId, userId });
      const likeCount = await Like.countDocuments({ postId });
      return res.status(200).json({ liked: true, likeCount });
    }

  } catch (err) {
    console.error("Toggle like error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


module.exports={
    toggleLike,
}