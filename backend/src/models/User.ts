import mongoose, { Document, Schema } from 'mongoose';

export type Role = 'ADMIN' | 'TEACHER' | 'STUDENT';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  username: string;
  passwordHash: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['ADMIN', 'TEACHER', 'STUDENT'], required: true },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', userSchema);
