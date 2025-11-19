// backend/server.js
import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import authRoutes from "./routes/authRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";

import User from "./models/User.js";
import bcrypt from "bcryptjs";

// ------------------- هنا عرّفنا الـ app -------------------
const app = express();

// ------------------- Middlewares -------------------
app.use(cors());
app.use(express.json());

// ------------------- Connexion MongoDB + création Admin -------------------
mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI)
  .then(async () => {
    console.log('Connexion à MongoDB réussie !');

    // === CREATE DEFAULT ADMIN IF NOT EXISTS ===
    const adminEmail = "admin@admin.com";
    const adminExists = await User.findOne({ email: adminEmail });

    if (!adminExists) {
      const hashed = await bcrypt.hash("admin123", 10);

      await User.create({
        firstName: "Super",
        lastName: "Admin",
        email: adminEmail,
        password: hashed,
        role: "admin"
      });

      console.log("✔ Admin created: admin@admin.com (password: admin123)");
    } else {
      console.log("✔ Admin already exists");
    }
  })
  .catch(err => console.log("Erreur de connexion MongoDB :", err));

// ------------------- Routes -------------------
app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);

// ------------------- Lancement du serveur -------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});
