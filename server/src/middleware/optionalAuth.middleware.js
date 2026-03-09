import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const optionalAuth = async (req, _res, next) => {
  try {
    const token = req.cookies.jwt;
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, "process.env.JWT_SECRET");
    if (!decoded?.userId) {
      req.user = null;
      return next();
    }

    const user = await User.findById(decoded.userId).select("-password");
    req.user = user || null;
    return next();
  } catch {
    req.user = null;
    return next();
  }
};
