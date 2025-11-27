// migrateAgeToDob.js
const mongoose = require("mongoose");
const User = require("../Model/userSchema");

const MONGO_URI = "mongodb://localhost:27017/Socialmedia";  // 🔴 change to your DB URI

async function migrate() {
  await mongoose.connect(MONGO_URI);
  console.log("✅ Connected to DB");

  const users = await User.find({ age: { $exists: true } });

  for (const u of users) {
    if (u.age) {
      // Approximate DOB using age (Years)
      const today = new Date();
      const birthYear = today.getFullYear() - u.age;
      const approxDOB = new Date(birthYear, 0, 1); // January 1st of calculated year

      u.dob = approxDOB;
      u.age = undefined;  // remove old age field
      await u.save();

      console.log(`Migrated user: ${u.email} → DOB: ${approxDOB.toISOString().split("T")[0]}`);
    }
  }

  console.log("🎉 Migration completed");
  mongoose.connection.close();
}

migrate().catch(err => {
  console.error("❌ Migration failed:", err);
  mongoose.connection.close();
});
