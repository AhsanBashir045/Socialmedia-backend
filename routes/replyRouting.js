const express = require('express');
const router = express.Router();
const cors = require('cors')


router.use(cors())
const { getReplies, addReply } = require('../Controller/replyController');
const authMiddleware = require('../Middleware/authmiddleware');

router.get('/:commentId/replies', authMiddleware, getReplies);
router.post('/:commentId/replies', authMiddleware, addReply);

module.exports = router;
