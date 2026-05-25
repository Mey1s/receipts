import mongoose, { Schema, Document } from 'mongoose';

export interface IRecipeIngredient {
  name: string;
  quantity: string;
  unit?: string;
}

export interface INutrition {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
}

export interface IRecipe extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  ingredients: IRecipeIngredient[];
  steps: string[];
  nutrition: INutrition;
  prepTime: number;
  cookTime?: number;
  totalTime?: number;
  servings: number;
  imageUrl?: string;
  cuisine?: string;
  mealType?: string;
  dietaryTags: string[];
  isFavorite: boolean;
  notes?: string;
  sourceIngredients: string[]; // Original ingredients used for generation
  rating?: number;
  createdAt: Date;
  updatedAt: Date;
}

const RecipeIngredientSchema = new Schema({
  name: { type: String, required: true },
  quantity: { type: String, required: true },
  unit: { type: String },
}, { _id: false });

const NutritionSchema = new Schema({
  calories: { type: Number, default: 0 },
  protein: { type: Number, default: 0 },
  carbs: { type: Number, default: 0 },
  fat: { type: Number, default: 0 },
  fiber: { type: Number },
  sugar: { type: Number },
}, { _id: false });

const RecipeSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String },
  ingredients: { type: [RecipeIngredientSchema], default: [] },
  steps: { type: [String], default: [] },
  nutrition: { type: NutritionSchema, default: {} },
  prepTime: { type: Number, default: 0 },
  cookTime: { type: Number },
  totalTime: { type: Number },
  servings: { type: Number, default: 2 },
  imageUrl: { type: String },
  cuisine: { type: String },
  mealType: { type: String },
  dietaryTags: { type: [String], default: [] },
  isFavorite: { type: Boolean, default: false },
  notes: { type: String },
  sourceIngredients: { type: [String], default: [] },
  rating: { type: Number, min: 1, max: 5 },
}, { timestamps: true });

// Index for efficient queries
RecipeSchema.index({ userId: 1, createdAt: -1 });
RecipeSchema.index({ userId: 1, isFavorite: 1 });
RecipeSchema.index({ userId: 1, mealType: 1 });

export default mongoose.model<IRecipe>('Recipe', RecipeSchema);
