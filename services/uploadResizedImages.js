const sharp = require("sharp");
const cloudinary = require("./cloudinary");
const fs = require("fs").promises;
const path = require("path");

const uploadResizedImages = async (filePath, filenameWithoutExt) => {
  const sizes = {
    hundred: 100,
    twofifty: 250,
    fourfifty: 450,
  };

  const urls = {};

  // Upload original image
  const originalUpload = await cloudinary.uploader.upload(filePath, {
    folder: "user_profiles",
    public_id: filenameWithoutExt + "_original",
  });
  urls.original = originalUpload.secure_url;

  // Resize & upload
  for (const [key, size] of Object.entries(sizes)) {
    // const resizedPath = path.join(__dirname, "..", "temp", `${filenameWithoutExt}_${size}.jpg`);
    const resizedPath = path.join(__dirname, "..", "uploads", `${filenameWithoutExt}_${size}.jpg`);


    await sharp(filePath)
      .resize(size)
      .toFile(resizedPath);

    const uploadRes = await cloudinary.uploader.upload(resizedPath, {
      folder: "user_profiles",
      public_id: filenameWithoutExt + `_${size}`,
    });

    urls[key] = uploadRes.secure_url;

    await fs.unlink(resizedPath);
  }

  // Delete original file from disk
  await fs.unlink(filePath);

  return urls;
};

module.exports = uploadResizedImages;
