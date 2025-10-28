import mongoose, { Document, Schema } from 'mongoose';

export interface IPager extends Document {
  pagerId: string;
  pagerName: string;
  createdAt: Date;
  lastActiveAt: Date;
  theme: string;
}

const pagerSchema = new Schema<IPager>({
  pagerId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  pagerName: {
    type: String,
    required: true,
    maxlength: 30
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastActiveAt: {
    type: Date,
    default: Date.now
  },
  theme: {
    type: String,
    enum: ['classic', 'green', 'amber', 'blue'],
    default: 'classic'
  }
}, {
  timestamps: true
});

export const Pager = mongoose.model<IPager>('Pager', pagerSchema);
