// backend/controllers/adminController.js
import User from "../models/User.js";

export const getAllUsers = async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Accès refusé" });
  }

  const users = await User.find().select("-password");
  res.json(users);
};

export const deleteUser = async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Accès refusé" });
  }

  await User.findByIdAndDelete(req.params.userId);
  res.json({ message: "Utilisateur supprimé" });
};
