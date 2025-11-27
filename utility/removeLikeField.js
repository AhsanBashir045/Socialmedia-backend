// removeLikesField.js

const mongoose = require('mongoose');
const Post = require('../Model/postSchema'); // ✅ adjust the path as needed

// Replace with your MongoDB connection string
const MONGO_URI = 'mongodb://localhost:27017/Socialmedia'; // ✅ update this

async function removeLikesField() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // const result = await Post.updateMany({}, { $unset: { likes: "" } });
        const result = await Post.updateMany(
            { likes: { $exists: true } },   // filter only posts where 'likes' field exists
            { $unset: { likes: "" } }
        );


        console.log(`✅ Successfully removed 'likes' field from ${result.modifiedCount} posts`);
    } catch (err) {
        console.error('❌ Error removing likes field:', err.message);
    }
    //   finally {
    //     await mongoose.disconnect();
    //     console.log('🔌 Disconnected from MongoDB');
    //   }
}

removeLikesField();
