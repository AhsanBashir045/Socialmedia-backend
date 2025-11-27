const FollowRequest = require("../Model/folllwerSchema");
// const Notification = require("../models/Notification"); 
const User = require("../Model/userSchema");
const { onlineUsers } = require("../index");

const sendFollowRequest = async (req, res) => {
    try {
        const followedById = req.userId;
        const { followedId } = req.body;

        // Prevent self-follow
        if (followedById.toString() === followedId) {
            return res.status(400).json({ message: "You can't follow yourself" });
        }

        // Check if already exists
        let existing = await FollowRequest.findOne({ followedById, followedId });
        if (existing) {
            return res.status(200).json({ status: existing.status });
        }

        const newReq = await FollowRequest.create({ followedById, followedId });

        const populatedRequest = await newReq.populate("followedById", "name profilePic");

        const io = req.app.get('io');
        const ownerSocketId = onlineUsers.get(followedId);
        if (ownerSocketId) {
            io.to(ownerSocketId).emit("newFollowRequest", {
                _id: newReq._id,
                followedById,
                followedId,
                status: newReq.status,
                createdAt: newReq.createdAt
            });
        }

        return res.status(201).json({ message: "Follow request sent", status: newReq.status });
    } catch (error) {
        console.error("error in following request : ", error);
        res.status(500).json({ message: "Server error", error });
    }
};


// const sendFollowRequest = async (req, res) => {
//   try {
//     const followedById = req.userId;
//     const { followedId } = req.body;

//     if (followedById.toString() === followedId) {
//       return res.status(400).json({ message: "You can't follow yourself" });
//     }

//     let existing = await FollowRequest.findOne({ followedById, followedId });
//     if (existing) {
//       return res.status(200).json({ status: existing.status });
//     }

//     const newReq = await FollowRequest.create({ followedById, followedId });
//     const populatedRequest = await newReq.populate("followedById", "name profilePic");

//     const io = req.app.get('io');
//     const ownerSocketId = onlineUsers.get(followedId);
//     if (ownerSocketId) {
//       io.to(ownerSocketId).emit("newFollowRequest", populatedRequest);
//     }

//     return res.status(201).json({ message: "Follow request sent", status: newReq.status });
//   } catch (error) {
//     console.error("error in following request : ", error);
//     res.status(500).json({ message: "Server error", error });
//   }
// };


const acceptFollowRequest = async (req, res) => {
    try {
        const { requestId } = req.body;

        const request = await FollowRequest.findById(requestId);
        if (!request) return res.status(404).json({ message: "Request not found" });

        // Only owner can accept
        if (request.followedId.toString() !== req.userId) {
            return res.status(403).json({ message: "Unauthorized" });
        }


        request.status = "accepted";
        await request.save();

        // Optional: Add to connections / followers list in User model
        await User.findByIdAndUpdate(request.followedId, { $addToSet: { followers: request.followedById } });
        await User.findByIdAndUpdate(request.followedById, { $addToSet: { following: request.followedId } });


        // Emit to follower if online
        const io = req.app.get('io');
        const followerSocketId = onlineUsers.get(request.followedById.toString());
        if (followerSocketId) {
            io.to(followerSocketId).emit("followRequestAccepted", {
                followedId: request.followedId,
                status: "accepted"
            });
        }

        res.json({ message: "Request accepted", status: "accepted" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error });
    }
};

const getFollowStatus = async (req, res) => {
    try {
        const followedById = req.userId;
        const { userId: followedId } = req.params;

        if (followedById.toString() === followedId) {
            return res.json({ status: "self" });
        }

        const existing = await FollowRequest.findOne({ followedById, followedId });

        if (existing) {
            return res.json({ status: existing.status });
        } else {
            return res.json({ status: "Follow" });
        }
    } catch (error) {
        console.error("Error getting follow status:", error);
        res.status(500).json({ message: "Server error", error });
    }
};

// const rejectFollowRequest = async (req, res) => {
//     try {
//         const requestId = req.params.id;
//         const request = await FollowRequest.findById(requestId);

//         if (!request) return res.status(404).json({ message: "Request not found" });

//         if (request.followedId.toString() !== req.userId) {
//             return res.status(403).json({ message: "Unauthorized" });
//         }

//         // Remove or mark as rejected
//         await FollowRequest.findByIdAndDelete(requestId);

//         res.json({ message: "Request rejected", status: "rejected" });
//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ message: "Server error" });
//     }
// };



const rejectFollowRequest = async (req, res) => {
  try {
    const requestId = req.params.id;
    const request = await FollowRequest.findById(requestId);

    if (!request) return res.status(404).json({ message: "Request not found" });

    if (request.followedId.toString() !== req.userId) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // ✅ Emit socket event before deleting
    const io = req.app.get('io');
    const requesterSocketId = onlineUsers.get(request.followedById.toString());
    if (requesterSocketId) {
      io.to(requesterSocketId).emit("followRequestRejected", {
        followedId: request.followedId,
        status: "rejected",
      });
    }

    // ❌ Remove the follow request
    await FollowRequest.findByIdAndDelete(requestId);

    res.json({ message: "Request rejected", status: "rejected" });
  } catch (error) {
    console.error("Error rejecting follow request:", error);
    res.status(500).json({ message: "Server error", error });
  }
};



const getPendingFollowRequests = async (req, res) => {
    try {
        const userId = req.userId;

        const requests = await FollowRequest.find({
            followedId: userId,
            status: "pending"
        })
            .populate("followedById", "name profilePic") // to show name & avatar in UI
            .sort({ createdAt: -1 });

        res.json({ requests });
    } catch (error) {
        console.error("Error fetching pending requests:", error);
        res.status(500).json({ message: "Server error", error });
    }
};
const unfollowUser = async (req, res) => {
  try {
    const followedById = req.userId;
    const { unfollowedId } = req.body;

    // Check if relationship exists
    const request = await FollowRequest.findOne({
      followedById,
      followedId: unfollowedId,
      status: "accepted",
    });

    if (!request) {
      return res.status(404).json({ message: "Follow relationship not found" });
    }

    // Remove follower and following references in User collections
    await User.findByIdAndUpdate(unfollowedId, {
      $pull: { followers: followedById },
    });

    await User.findByIdAndUpdate(followedById, {
      $pull: { following: unfollowedId },
    });

    // Optional: Remove the follow request record
    await FollowRequest.findByIdAndDelete(request._id);

    res.json({ message: "Unfollowed successfully", status: "follow" });
  } catch (error) {
    console.error("Error unfollowing user:", error);
    res.status(500).json({ message: "Server error", error });
  }
};

module.exports = {
    acceptFollowRequest,
    sendFollowRequest,
    getFollowStatus,
    rejectFollowRequest,
    getPendingFollowRequests,
    unfollowUser
}