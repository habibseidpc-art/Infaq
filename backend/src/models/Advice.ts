import mongoose, { Document, Schema } from 'mongoose';

export interface IAdvice extends Document {
  _id: mongoose.Types.ObjectId;
  teacherId: mongoose.Types.ObjectId;
  courseId?: mongoose.Types.ObjectId;
  studentId?: mongoose.Types.ObjectId;
  title: string;
  message: string;
  createdAt: Date;
}

const adviceSchema = new Schema<IAdvice>(
  {
    teacherId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', default: null },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true },
  },
  { timestamps: true }
);

export const Advice = mongoose.model<IAdvice>('Advice', adviceSchema);
