import mongoose, { Schema, Document } from 'mongoose';

export interface IInventoryItem extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  quantity: string;
  expiryDate?: Date;
  category: string;
  barcode?: string;
}

const InventoryItemSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  quantity: { type: String, required: true },
  expiryDate: { type: Date },
  category: { type: String, default: 'Other' },
  barcode: { type: String },
}, { timestamps: true });

export default mongoose.model<IInventoryItem>('InventoryItem', InventoryItemSchema);
