import mongoose, { Document, Schema } from 'mongoose';

export type MaterialType = 'PDF' | 'VIDEO';

export interface IMaterial extends Document {
  _id: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  type: MaterialType;
  title: string;
  fileUrl: string;
  publicId?: string;
  createdAt: Date;
}

const materialSchema = new Schema<IMaterial>(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    type: { type: String, enum: ['PDF', 'VIDEO'], required: true },
    title: { type: String, required: true, trim: true },
    fileUrl: { type: String, required: true },
    publicId: { type: String },
  },
  { timestamps: true }
);

export const Material = mongoose.model<IMaterial>('Material', materialSchema);
