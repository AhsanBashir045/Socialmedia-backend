const express = require('express');
const cors = require('cors')
const router = express.Router();
const upload = require('../Middleware/upload'); 


const usercontroller=require('../Controller/userController')
const usermiddleware = require('../Middleware/authmiddleware');
router.use(cors())


router.post(`/signup`, usercontroller.signup);
router.post(`/signin`, usercontroller.signin);
router.put("/updateProfile", usermiddleware, upload.single("profilePic"), usercontroller.updateProfile);
router.get(`/stats`, usermiddleware, usercontroller.getUserStats);

// router.delete(`/delete/:email`,usercontroller.deleteUser);
// router.put(`/update`,usercontroller.updateUser);


module.exports = router;