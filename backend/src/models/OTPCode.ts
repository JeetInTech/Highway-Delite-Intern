import mongoose, { Document, Schema } from 'mongoose';

export interface IOTPCode extends Document {
  code: string;
  email: string;
  userId?: mongoose.Types.ObjectId;
  expiresAt: Date;
  isUsed: boolean;
  createdAt: Date;
}

const OTPCodeSchema = new Schema<IOTPCode>(
  {
    code: {
      type: String,
      required: true,
      length: 6
    },
    email: {
      type: String,
      required: true,
      lowercase: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    expiresAt: {
      type: Date,
      required: true
    },
    isUsed: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

export const OTPCode = mongoose.model<IOTPCode>('OTPCode', OTPCodeSchema);
