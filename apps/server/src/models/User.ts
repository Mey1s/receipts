import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password?: string;
  name: string;
  preferences: {
    dietary: string[];
    allergies: string[];
    healthGoals: string[];
    favoriteCuisines: string[];
  };
  isPremium: boolean;
}

const UserSchema: Schema = new Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String },
  name: { type: String, required: true },
  preferences: {
    dietary: { type: [String], default: [] },
    allergies: { type: [String], default: [] },
    healthGoals: { type: [String], default: [] },
    favoriteCuisines: { type: [String], default: [] },
  },
  isPremium: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model<IUser>('User', UserSchema);
