import { Types } from "mongoose";
export type Event = {
  _id: Types.ObjectId;
  title: string;
  description: string;
  date: Date;
  location: string;
  createdAt: Date;
  updatedAt: Date;
};
