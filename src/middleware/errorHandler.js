export const errorHandler = (err, req, res, next) => {
  if (err?.name === "ZodError") return res.status(400).json({ message: "Validation error", errors: err.errors });
  if (err?.code === 11000) return res.status(409).json({ message: "Duplicate key" });
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
};
