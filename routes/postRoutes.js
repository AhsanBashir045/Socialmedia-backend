const express = require('express');
const router = express.Router();
const multer = require('multer');
const cors = require('cors')
const { createPost, getAllPosts  , toggleLike , getMyPosts ,showEditPost , updatePost, deletePost } = require('../Controller/postController');
const authMiddleware = require('../Middleware/authmiddleware');


router.use(cors())

// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, 'uploads/');
//   },
//   filename: function (req, file, cb) {
//     const uniqueName = `${Date.now()}-${file.originalname}`;
//     cb(null, uniqueName);
//   }
// });
// const upload = multer({ storage });

//------------ media through cloudinary---------------------------------------------------

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 }, // allow up to 50MB
  fileFilter: (req, file, cb) => {
    const ok = /^(image|video)\/(png|jpe?g|webp|gif|mp4|mov|avi|mkv)$/.test(file.mimetype);
    cb(ok ? null : new Error('Only image or video files are allowed'), ok);
  }
});

// Routes
router.post('/create',  upload.single('file'), authMiddleware, createPost);
router.get('/all',authMiddleware, getAllPosts);
router.get('/myPosts',authMiddleware, getMyPosts);
router.get('/showEditPost/:id',authMiddleware, showEditPost);
router.put('/:id/like', authMiddleware, toggleLike);
router.put('/editPost/:id', authMiddleware, updatePost);
router.delete('/deletePost/:id',authMiddleware,deletePost)


module.exports = router;
