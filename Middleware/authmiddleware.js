
const jwt = require('jsonwebtoken');
const secretKey = 'your_super_secret_key';

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Authentication token required' });
    }

    jwt.verify(token, secretKey, (err, decoded) => {
        if (err) {
            console.log(err.message);
            return res.status(403).json({ message: 'Invalid or expired token' });
        }
        req.userId = decoded.UserID
        next();
    });
};

module.exports = authenticateToken;

