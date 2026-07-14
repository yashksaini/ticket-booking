import { Types } from "mongoose";

export type User = {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: Role;
  updatedAt: Date;
  createdAt: Date;
};

export type Role = "user" | "admin";
