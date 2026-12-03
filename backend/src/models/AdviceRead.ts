import mongoose, { Document, Schema } from 'mongoose';

export interface IAdviceRead extends Document {
  _id: mongoose.Types.ObjectId;
  adviceId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  readAt: Date;
}

const adviceReadSchema = new Schema<IAdviceRead>({
  adviceId: { type: Schema.Types.ObjectId, ref: 'Advice', required: true },
  studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  readAt: { type: Date, default: Date.now },
});

adviceReadSchema.index({ adviceId: 1, studentId: 1 }, { unique: true });

export const AdviceRead = mongoose.model<IAdviceRead>('AdviceRead', adviceReadSchema);
