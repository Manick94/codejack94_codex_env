import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  const { name, email, password, roleName = "ADMIN" } = req.body;
  const role = await prisma.role.upsert({ where: { name: roleName }, update: {}, create: { name: roleName } });
  const hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { name, email, passwordHash: hash, roleId: role.id } });
  res.json({ id: user.id, email: user.email });
});

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign({ userId: user.id, role: user.role.name }, process.env.JWT_SECRET || "dev-secret", {
    expiresIn: "7d"
  });
  res.json({ token });
});
