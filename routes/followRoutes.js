// routes/followRoutes.js
const express = require("express");
const router = express.Router();
const cors = require('cors')


router.use(cors())

const { sendFollowRequest, acceptFollowRequest ,getFollowStatus,rejectFollowRequest,getPendingFollowRequests ,unfollowUser} = require("../Controller/followController");
const verify = require("../Middleware/authmiddleware");

router.post("/request", verify, sendFollowRequest);
router.post("/accept", verify, acceptFollowRequest);
router.get("/status/:userId", verify, getFollowStatus);
router.post("/reject/:id", verify, rejectFollowRequest);
router.get("/pending", verify, getPendingFollowRequests);
router.post("/unfollow", verify, unfollowUser);



module.exports = router;
