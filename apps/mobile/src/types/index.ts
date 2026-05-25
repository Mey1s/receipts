// User types
export interface UserPreferences {
  dietary: string[];
  allergies: string[];
  healthGoals: string[];
  favoriteCuisines: string[];
}

export interface User {
  _id: string;
  email: string;
  name: string;
  preferences: UserPreferences;
  isPremium: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Recipe types
export interface RecipeIngredient {
  name: string;
  quantity: string;
  unit?: string;
}

export interface Nutrition {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
}

export interface Recipe {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  ingredients: RecipeIngredient[];
  steps: string[];
  nutrition: Nutrition;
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
  sourceIngredients: string[];
  rating?: number;
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedRecipe {
  title: string;
  description?: string;
  ingredients: RecipeIngredient[];
  steps: string[];
  nutrition: Nutrition;
  prepTime: number;
  cookTime?: number;
  servings: number;
  imageUrl?: string;
  cuisine?: string;
  mealType?: string;
  sourceIngredients: string[];
}

// Inventory types
export interface InventoryItem {
  _id: string;
  userId: string;
  name: string;
  quantity: string;
  expiryDate?: string;
  category: string;
  barcode?: string;
  isExpired?: boolean;
  isExpiringSoon?: boolean;
  status: 'EXPIRED' | 'URGENT' | 'OK';
  createdAt: string;
  updatedAt: string;
}

// API response types
export interface PaginatedResponse<T> {
  recipes: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Constants
export const DIETARY_OPTIONS = [
  'Vegetarian',
  'Vegan',
  'Keto',
  'Paleo',
  'Gluten-Free',
  'Dairy-Free',
  'Low-Carb',
  'Low-Fat',
  'Mediterranean',
  'Whole30',
] as const;

export const CUISINE_OPTIONS = [
  'Italian',
  'Mexican',
  'Chinese',
  'Japanese',
  'Indian',
  'Thai',
  'French',
  'Greek',
  'American',
  'Mediterranean',
  'Korean',
  'Vietnamese',
  'Middle Eastern',
  'Spanish',
] as const;

export const MEAL_TYPES = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snack',
  'Dessert',
  'Appetizer',
] as const;

export const HEALTH_GOALS = [
  'Weight Loss',
  'Muscle Gain',
  'Heart Health',
  'Energy Boost',
  'Better Sleep',
  'Digestive Health',
  'Blood Sugar Control',
] as const;

export const INVENTORY_CATEGORIES = [
  'All',
  'Produce',
  'Dairy',
  'Meat',
  'Seafood',
  'Grains',
  'Spices',
  'Beverages',
  'Snacks',
  'Frozen',
  'Canned',
  'Condiments',
  'Other',
] as const;

// Navigation types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Login: undefined;
  Register: undefined;
  Camera: { onIngredientsDetected?: (ingredients: string[]) => void };
  RecipeDetail: { recipeId: string };
  AddInventory: { item?: InventoryItem };
};

export type MainTabParamList = {
  Home: undefined;
  Recipes: { ingredients?: string[] };
  Inventory: undefined;
  Profile: undefined;
};
