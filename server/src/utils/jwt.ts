import jwt from "jsonwebtoken";
import { Role } from "../types/users";

const JWT_SECRET = process.env.JWT_SECRET || "my_jwt_secret_key";

export const generateToken = (userId: string, role: Role) => {
  return jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: "7d" });
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, JWT_SECRET);
};
