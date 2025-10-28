import mongoose, { Document, Schema } from 'mongoose';

export interface IMessage extends Document {
  pagerId: string;
  senderName: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
  messageType: 'text' | 'numeric';
}

const messageSchema = new Schema<IMessage>({
  pagerId: {
    type: String,
    required: true,
    index: true
  },
  senderName: {
    type: String,
    required: true,
    maxlength: 20
  },
  content: {
    type: String,
    required: true,
    maxlength: 200
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  isRead: {
    type: Boolean,
    default: false
  },
  messageType: {
    type: String,
    enum: ['text', 'numeric'],
    default: 'text'
  }
}, {
  timestamps: true
});

// Index for efficient querying
messageSchema.index({ pagerId: 1, timestamp: -1 });

export const Message = mongoose.model<IMessage>('Message', messageSchema);
