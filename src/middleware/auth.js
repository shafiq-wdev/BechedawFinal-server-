export const verifyJWT = async (req, res, next) => {
  const auth = req.app.locals.auth;
  if (!auth) return res.status(500).json({ message: "Auth not initialized" });
  const session = await auth.api.getSession({
    headers: req.headers,
  });
  if (!session?.user) return res.status(401).json({ message: "Unauthorized" });
  const u = session.user;
  req.user = {
    _id: u.id,
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role ?? "user",
    sellerStatus: u.sellerStatus ?? "pending",
    profileImage: u.image ?? null,
    image: u.image ?? null,
  };
  next();
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ message: "Forbidden" });
  next();
};

export const requireApprovedSeller = (req, res, next) => {
  if (!req.user || req.user.role !== "seller" || req.user.sellerStatus !== "approved")
    return res.status(403).json({ message: "Seller not approved" });
  next();
};

export const requireAdmin = [verifyJWT, requireRole("admin")];
export const requireSeller = [verifyJWT, requireRole("seller"), requireApprovedSeller];
export const requireUser = [verifyJWT, requireRole("user", "seller", "admin")];

export const isOwner = (req, res, next) => {
  const ownerId = req.params.userId || req.body?.userId || req.resourceOwner;
  if (ownerId && String(ownerId) !== String(req.user?._id)) return res.status(403).json({ message: "Not owner" });
  next();
};
