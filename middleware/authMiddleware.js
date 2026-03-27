const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

const protect = async (req, res, next) => {
  let token;

  // Check Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      // Bearer token split
      token = req.headers.authorization.split(" ")[1];

      // JWT verify
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // User attach to req (password excluded)
      req.user = await User.findById(decoded.id).select("-password");

      console.log("Protect Middleware - Logged-in User:", req.user);
      next();
    } catch (error) {
      console.log("JWT Error:", error);
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  // No token case
  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }
};

module.exports = protect;