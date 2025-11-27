const multer = require('multer');
const path = require('path');

// Configure storage for uploaded files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // folder where files will be saved
  },
//   filename: (req, file, cb) => {
//     // Unique filename: current timestamp + original name
//     const uniqueName = Date.now() + '-' + file.originalname;
//     cb(null, uniqueName);
//   }
filename: (req, file, cb) => {
  // Replace spaces with dashes
  const sanitizedName = file.originalname.replace(/\s+/g, '-');
  const uniqueName = Date.now() + '-' + sanitizedName;
  cb(null, uniqueName);
}
});



// Filter to allow only image files
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only images are allowed (jpeg, jpg, png, gif)'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // max 5MB file size
  fileFilter: fileFilter,
});

module.exports = upload;
