const { decode } = require("jsonwebtoken");
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET;
module.exports = function (req, res, next){
    const bearerHeader = req.headers ['authorization'];

    if (!bearerHeader){
        return res.status(403).json({ message : "Token tidak disediakan"});
    }

    const token = bearerHeader;
    jwt.verify(token, JWT_SECRET, (err, decoded) =>{
        if (err) return res.status(401).json({message: "Token tidak valid atau expired"});
        
        req.user = decoded;
        next();
    });
};