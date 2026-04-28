import jwt from "jsonwebtoken";

// Verifies JWT and attaches user payload to req.user
export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }
  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { userId, role }
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

// Checks that req.user is admin OR owns the resource (resourceUserId)
export function authorizeOwnerOrAdmin(resourceUserId) {
  return (req, res, next) => {
    if (req.user.role === "admin" || req.user.userId === resourceUserId) {
      return next();
    }
    return res.status(403).json({ error: "Forbidden" });
  };
}

// Admin-only guard
export function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
}
