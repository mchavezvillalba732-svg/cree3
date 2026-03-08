const jwt = require("jsonwebtoken");

function auth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : req.cookies?.token;

  if (!token) {
    return res.status(401).json({ message: "Token requerido." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "cree_super_secret");
    req.user = decoded;
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Token invalido o expirado." });
  }
}

module.exports = auth;
