const jwt = require('jsonwebtoken');
const user = require('../Model/userSchema');
const bcrypt = require('bcryptjs')
const cloudinary = require("../services/cloudinary")
const uploadResizedImages = require("../services/uploadResizedImages");
const path = require('path');
const fs = require('fs');
const Post=require("../Model/postSchema")
const Like=require("../Model/likeSchema")
const Follow = require("../Model/folllwerSchema")



const calculateAge = (dob) => {
    if (!dob) return null;
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
};

//  Signup
const signup = async (req, res) => {
    try {
        const data = req.body;
        if (!data.dob || !data.name || !data.email || !data.password) {
            return res.status(400).json({ status: "error", message: "Name, Email,DOB and Password are required" });
        }
        console.log(data);

        const saltRounds = 10;
        const salt = await bcrypt.genSalt(saltRounds);
        const hashedPassword = await bcrypt.hash(data.password, salt);

        const existingUser = await user.findOne({ email: data.email.toLowerCase().trim() });
        if (existingUser) {
            return res.status(409).json({ message: "User already exists" });
        }

        await user.create({
            name: data.name.trim(),
            email: data.email.toLowerCase().trim(),
            password: hashedPassword,
            dob: new Date(dob)
        });

        return res.status(201).json({ message: "User created successfully" });
    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};

//  Signin
const signin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and Password are required" });
        }

        // 1. Find user by email only
        const existingUser = await user.findOne({ email: email.toLowerCase().trim() });

        if (!existingUser) {
            return res.status(404).json({ message: "Teacher not found" });
        }

        // 2. Compare entered password with hashed password
        const isMatch = await bcrypt.compare(password, existingUser.password);

        if (!isMatch) {
            return res.status(401).json({ message: "Incorrect credentials" });
        }

        // 3. Generate JWT token
        const secret = 'your_super_secret_key';
        const token = jwt.sign({ UserID: existingUser._id }, secret, { expiresIn: '1h' });

        return res.status(200).json({ message: "Teacher signed in successfully", token: token, user: existingUser });

    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};


// Delete User
const deleteUser = async (req, res) => {
    try {
        const email = req.params.email;

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const result = await user.findOneAndDelete({ email: email.toLowerCase().trim() });

        if (result) {
            return res.status(200).json({ message: "User deleted successfully", user: result });
        } else {
            return res.status(404).json({ message: "User not found" });
        }

    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};

// Update User
const updateUser = async (req, res) => {
    try {
        const { email, name, password, dob } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required to update user" });
        }

        const updatedUser = await user.findOneAndUpdate(
            { email: email.toLowerCase().trim() },
            { name, password, dob },
            { new: true }
        );

        if (updatedUser) {
            return res.status(200).json({ message: "User updated successfully", user: updatedUser });
        } else {
            return res.status(404).json({ message: "User not found" });
        }
    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};



//  Update User Profile (with image)


const updateProfile = async (req, res) => {
    try {
        const { name, dob } = req.body;

        const currentUser = await user.findById(req.userId);
        if (!currentUser) {
            return res.status(404).json({ message: "User not found" });
        }

        currentUser.name = name || currentUser.name;
        currentUser.dob = dob ? new Date(dob) : currentUser.dob;

        if (req.file) {
            // Use original filename (without extension) for Cloudinary public_id
            const filenameWithoutExt = path.parse(req.file.originalname).name;

            // Upload resized images and get URLs
            const uploadedUrls = await uploadResizedImages(req.file.path, filenameWithoutExt);

            // Replace existing profilePic object
            currentUser.profilePic = uploadedUrls;
        }

        const updatedUser = await currentUser.save();
        res.status(200).json({ message: "Profile updated", updatedUser });

    } catch (err) {
        console.error("Error updating profile:", err.message);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
};



//  Get All Users
const userData = async (req, res) => {
    try {
        const users = await user.find({});
        return res.status(200).json(users);
    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ message: "Error fetching users", error: err.message });
    }
};


const getUserStats = async (req, res) => {
    try {
        const userId = req.userId; // from auth middleware

        // 1. Count how many posts user created
        const totalPosts = await Post.countDocuments({ userId: userId });
        // 2. Get all posts by this user to find their IDs
        const userPosts = await Post.find({ userId: userId }, "_id");
        const postIds = userPosts.map(post => post._id);

        // 3. Count how many likes those posts have received
        const totalLikes = await Like.countDocuments({ postId: { $in: postIds } });
        // 4. Total connections placeholder (0 for now)
        // const totalConnections = 0;
        const totalConnections = await Follow.countDocuments({followedId: userId})
        console.log("Total followers : ",totalConnections);

        return res.status(200).json({
            totalPosts,
            totalLikes,
            totalConnections
        });

    } catch (err) {
        console.error("Error fetching user stats:", err.message);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};

module.exports = {
    signup,
    signin,
    deleteUser,
    updateUser,
    updateProfile,
    userData,
    getUserStats
};
