const jwt = require('jsonwebtoken');

exports.userAuth = (req, res, next) => {
    try {
        const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ message: 'Not authorized, token missing' });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; 
        next();
    } catch (err) {
        res.status(401).json({ message: 'Not authorized, token invalid', error: err.message });
    }
};
