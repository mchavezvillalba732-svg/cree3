const jwt = require("jsonwebtoken");

function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : req.cookies?.token;
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "cree_super_secret");
    req.user = decoded;
  } catch (_error) {
    // ignore invalid optional token
  }
  return next();
}

module.exports = optionalAuth;
