const cloudinary = require('cloudinary').v2;

cloudinary.config({
    cloud_name: 'ddwck4llj' ,
    api_key:'363591946791671',
    api_secret:'o7DeP57VHIqmb6ajpSyAVcDhvHo'
});

module.exports = cloudinary;