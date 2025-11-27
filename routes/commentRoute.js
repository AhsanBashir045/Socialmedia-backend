
const express = require('express');
const cors = require('cors')

const router = express.Router();

router.use(cors())

const { getComments, addComment } = require('../Controller/commentController');
const authMiddleware = require('../Middleware/authmiddleware');

router.get('/:postId/comments', getComments);
router.post('/:postId/comments', authMiddleware, addComment);

module.exports = router;
