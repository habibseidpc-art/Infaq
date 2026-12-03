import mongoose, { Document, Schema } from 'mongoose';

export interface IScore extends Document {
  _id: mongoose.Types.ObjectId;
  assessmentId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  mark: number;
  createdAt: Date;
  updatedAt: Date;
}

const scoreSchema = new Schema<IScore>(
  {
    assessmentId: { type: Schema.Types.ObjectId, ref: 'Assessment', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    mark: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

scoreSchema.index({ assessmentId: 1, studentId: 1 }, { unique: true });

export const Score = mongoose.model<IScore>('Score', scoreSchema);
