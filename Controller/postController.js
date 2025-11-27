const Post = require('../Model/postSchema');
const User = require('../Model/userSchema');
const Like = require('../Model/likeSchema');
const path = require('path');
const fs = require('fs');
const cloudinary = require("../services/cloudinary")
const streamifier = require("streamifier");
const { rejects } = require('assert');


const createPost = async (req, res) => {
  try {
    const { title, description } = req.body;

    // Validate required fields (media is optional)
    if (!title || !description) {
      return res.status(400).json({ message: "Title and description are required" });
    }

    let mediaUrl = null;
    let mediaType = null;

    // If media file is present, upload to Cloudinary
    if (req.file) {
      const isVideo = req.file.mimetype.startsWith('video/');
      mediaType = isVideo ? 'video' : 'image';

      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'posts',
            resource_type: 'auto',
          },
          (err, result) => {
            if (err) return reject(err);
            resolve(result);
          }
        );
        streamifier.createReadStream(req.file.buffer).pipe(stream);
      });

      mediaUrl = uploadResult.secure_url;
    }

    // Create post with or without media
    const newPost = new Post({
      title,
      description,
      mediaType,
      mediaUrl,
      userId: req.userId,
    });

    await newPost.save();

    res.status(201).json({ message: "Post created", post: newPost });
  } catch (err) {
    console.error("Error creating post:", err.message);
    res.status(500).json({ message: "Server Error" });
  }
};

// const getAllPosts = async (req, res) => {
//   try {
//     const page = parseInt(req.query.page) || 0;
//     const limit = 1;

//     const users = await User.find({}, '_id').lean();

//     let postsData = [];

//     if (users.length === 1) {

//       // Only one user — return all their posts paginated

//       const userId = users[0]._id;

//       postsData = await Post.find({ userId })
//         .sort({ createdAt: -1 })
//         .skip(page * limit)
//         .limit(limit)
//         .populate('userId', 'name profilePic')
//         .populate('likes', 'name profilePic')
//         .lean();
//     } else {

//       // Multiple users — return one post per user (paginated)

//       const postsPerUser = await Promise.all(
//         users.map(async (user) => {
//           const post = await Post.find({ userId: user._id })
//             .sort({ createdAt: -1 })
//             .skip(page * limit)
//             .limit(limit)
//             .populate('userId', 'name profilePic')
//             .populate('likes', 'name profilePic')
//             .lean();

//           return post[0]; // Get only one post per user
//         })
//       );

//       postsData = postsPerUser.filter(Boolean);
//     }

//     const userId = req.userId;

//     // Add like info and clean output
//     const updatedPosts = postsData.map((post) => {
//       const isLiked = post.likes.some((id) => id._id.toString() === userId);

//       return {
//         _id: post._id, // ensure _id is always included
//         title: post.title,
//         description: post.description,
//         mediaUrl: post.mediaUrl,
//         mediaType: post.mediaType,
//         userId: post.userId,
//         createdAt: post.createdAt,
//         isLiked,
//         likeCount: post.likes.length,
//         likedUsers: post.likes?.slice(0, 2) || [],
//       };
//     });

//     res.status(200).json(updatedPosts);
//   } catch (err) {
//     console.error("Error getting posts:", err.message);
//     res.status(500).json({ message: "Server Error" });
//   }
// };



const getAllPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 0;
    const limit = 1;

    const users = await User.find({}, '_id').lean();
    let postsData = [];

    if (users.length === 1) {
      const userId = users[0]._id;

      postsData = await Post.find({ userId })
        .sort({ createdAt: -1 })
        .skip(page * limit)
        .limit(limit)
        .populate('userId', 'name profilePic')
        .lean();
    } else {
      const postsPerUser = await Promise.all(
        users.map(async (user) => {
          const post = await Post.find({ userId: user._id })
            .sort({ createdAt: -1 })
            .skip(page * limit)
            .limit(limit)
            .populate('userId', 'name profilePic')
            .lean();

          return post[0];
        })
      );

      postsData = postsPerUser.filter(Boolean);
    }

    const userId = req.userId;

    // Add like info from Like collection
    const updatedPosts = await Promise.all(postsData.map(async (post) => {
      const likeCount = await Like.countDocuments({ postId: post._id });
      const isLiked = await Like.exists({ postId: post._id, userId });

      const likedUsers = await Like.find({ postId: post._id })
        .limit(2)
        .populate('userId', 'name profilePic');

      return {
        ...post,
        isLiked: !!isLiked,
        likeCount,
        likedUsers: likedUsers.map(like => like.userId), // extract user objects
      };
    }));

    res.status(200).json(updatedPosts);
  } catch (err) {
    console.error("Error getting posts:", err.message);
    res.status(500).json({ message: "Server Error" });
  }
};


// const toggleLike = async (req, res) => {
//   try {
//     const postId = req.params.id;
//     const userId = req.userId;

//     // Check if post exists
//     const post = await Post.findById(postId);
//     if (!post) return res.status(404).json({ message: "Post not found" });

//     // Check if like already exists
//     const existingLike = await Like.findOne({ postId, userId });

//     if (existingLike) {
//       // If already liked, remove the like (unlike)
//       await Like.deleteOne({ _id: existingLike._id });
//     } else {
//       // If not liked yet, create a new like
//       const newLike = new Like({ postId, userId });
//       await newLike.save();
//     }

//     // Count total likes after toggle
//     const likeCount = await Like.countDocuments({ postId });

//     res.status(200).json({
//       liked: !existingLike,
//       likeCount,
//     });

//   } catch (err) {
//     console.error("Toggle like error:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// };


const toggleLike = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.userId;

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const existingLike = await Like.findOne({ postId, userId });

    if (existingLike) {
      await Like.deleteOne({ _id: existingLike._id });
    } else {
      const newLike = new Like({ postId, userId });
      await newLike.save();
    }

    const likeCount = await Like.countDocuments({ postId });

    // Emit to all clients
    const io = req.app.get("io");
    io.emit("likeUpdated", {
      postId,
      likeCount,
      likerId: userId,
      liked:!existingLike
    });

    res.status(200).json({
      liked: !existingLike,
      likeCount,
    });

  } catch (err) {
    console.error("Toggle like error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

const getMyPosts = async (req, res) => {
  try {
    const userId = req.userId;
    // Get all posts by the logged-in user
    const posts = await Post.find({ userId })
      .sort({ createdAt: -1 })
      .populate('userId', 'name profilePic') // Include author name and profilePic
      .lean();

    // For each post, fetch like info from the Like collection
    const enrichedPosts = await Promise.all(
      posts.map(async (post) => {
        const likeCount = await Like.countDocuments({ postId: post._id });
        const isLiked = await Like.exists({ postId: post._id, userId });

        const likedUsers = await Like.find({ postId: post._id })
          .limit(2)
          .populate('userId', 'name profilePic');

        return {
          ...post,
          isLiked: !!isLiked,
          likeCount,
          likedUsers: likedUsers.map((like) => like.userId), // return only user data
        };
      })
    );
    // console.log(enrichedPosts)
    res.status(200).json({ posts: enrichedPosts });
  } catch (err) {
    console.error("Error fetching user's posts:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;
    const userId = req.userId;

    // Validate required fields
    if (!title || !description) {
      return res.status(400).json({ message: "Title and description are required" });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Ensure only the post owner can update it
    if (post.userId.toString() !== userId) {
      return res.status(403).json({ message: "Unauthorized to update this post" });
    }

    post.title = title;
    post.description = description;

    await post.save();

    res.status(200).json({ message: "Post updated successfully", post });
  } catch (err) {
    console.error("Error updating post:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};


const showEditPost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const post = await Post.findById(id).lean();

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.userId.toString() !== userId) {
      return res.status(403).json({ message: "Unauthorized to access this post" });
    }

    res.status(200).json({ post });
  } catch (err) {
    console.error("Error fetching post for editing:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};


const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    // 1. Find the post
    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // 2. Ensure only the post owner can delete
    if (post.userId.toString() !== userId) {
      return res.status(403).json({ message: "Unauthorized to delete this post" });
    }

    // 3. Delete associated likes (optional but recommended)
    await Like.deleteMany({ postId: id });

    // 4. Delete the post
    await Post.findByIdAndDelete(id);

    res.status(200).json({ message: "Post deleted successfully" });

  } catch (err) {
    console.error("Error deleting post:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};



module.exports = { createPost, getAllPosts, toggleLike,getMyPosts ,updatePost,showEditPost , deletePost };

