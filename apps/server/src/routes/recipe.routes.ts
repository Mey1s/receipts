import { Router, Response } from 'express';
import { generateRecipe, generateRecipeImage, detectIngredientsFromImage } from '../services/ai.service';
import Recipe from '../models/Recipe';
import { AuthRequest } from '../middleware/auth';

const router = Router();

// Generate a new recipe using AI
router.post('/generate', async (req: AuthRequest, res: Response) => {
  try {
    const { ingredients, dietaryPreferences, servings, cuisine, mealType } = req.body;
    
    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ error: 'Ingredients array is required' });
    }

    const recipe = await generateRecipe({
      ingredients,
      dietaryPreferences: dietaryPreferences || [],
      servings: servings || 2,
      cuisine,
      mealType,
    });
    
    // Generate image for the recipe
    const imageUrl = await generateRecipeImage(recipe.title);
    
    // Add source ingredients to the response
    res.json({ 
      ...recipe, 
      imageUrl,
      sourceIngredients: ingredients,
      servings: servings || 2,
      cuisine,
      mealType,
    });
  } catch (error: any) {
    console.error('Generate recipe error:', error);
    res.status(500).json({ error: 'Failed to generate recipe' });
  }
});

// Detect ingredients from an image
router.post('/detect-ingredients', async (req: AuthRequest, res: Response) => {
  try {
    const { image } = req.body;
    
    if (!image) {
      return res.status(400).json({ error: 'Base64 image is required' });
    }

    // Remove data URL prefix if present
    const base64Image = image.replace(/^data:image\/\w+;base64,/, '');
    
    const ingredients = await detectIngredientsFromImage(base64Image);
    res.json({ ingredients });
  } catch (error: any) {
    console.error('Detect ingredients error:', error);
    res.status(500).json({ error: 'Failed to detect ingredients from image' });
  }
});

// Save a recipe
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const {
      title,
      description,
      ingredients,
      steps,
      nutrition,
      prepTime,
      cookTime,
      totalTime,
      servings,
      imageUrl,
      cuisine,
      mealType,
      dietaryTags,
      sourceIngredients,
      notes,
    } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const recipe = new Recipe({
      userId: req.user?._id,
      title,
      description,
      ingredients: ingredients || [],
      steps: steps || [],
      nutrition: nutrition || {},
      prepTime: prepTime || 0,
      cookTime,
      totalTime,
      servings: servings || 2,
      imageUrl,
      cuisine,
      mealType,
      dietaryTags: dietaryTags || [],
      sourceIngredients: sourceIngredients || [],
      notes,
    });

    await recipe.save();
    res.status(201).json(recipe);
  } catch (error: any) {
    console.error('Save recipe error:', error);
    res.status(500).json({ error: 'Failed to save recipe' });
  }
});

// Get all saved recipes with pagination and filters
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      favorite, 
      cuisine, 
      mealType,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    const query: any = { userId: req.user?._id };
    
    if (favorite === 'true') {
      query.isFavorite = true;
    }
    if (cuisine) {
      query.cuisine = cuisine;
    }
    if (mealType) {
      query.mealType = mealType;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const sortOrder = order === 'asc' ? 1 : -1;

    const [recipes, total] = await Promise.all([
      Recipe.find(query)
        .sort({ [sortBy as string]: sortOrder })
        .skip(skip)
        .limit(Number(limit)),
      Recipe.countDocuments(query),
    ]);

    res.json({
      recipes,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error: any) {
    console.error('Get recipes error:', error);
    res.status(500).json({ error: 'Failed to get recipes' });
  }
});

// Get recent recipes (for home screen)
router.get('/recent', async (req: AuthRequest, res: Response) => {
  try {
    const { limit = 5 } = req.query;
    
    const recipes = await Recipe.find({ userId: req.user?._id })
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .select('title imageUrl prepTime mealType createdAt');

    res.json(recipes);
  } catch (error: any) {
    console.error('Get recent recipes error:', error);
    res.status(500).json({ error: 'Failed to get recent recipes' });
  }
});

// Get single recipe by ID
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const recipe = await Recipe.findOne({
      _id: req.params.id,
      userId: req.user?._id,
    });

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }

    res.json(recipe);
  } catch (error: any) {
    console.error('Get recipe error:', error);
    res.status(500).json({ error: 'Failed to get recipe' });
  }
});

// Update recipe
router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const allowedUpdates = [
      'title', 'description', 'ingredients', 'steps', 'nutrition',
      'prepTime', 'cookTime', 'totalTime', 'servings', 'imageUrl',
      'cuisine', 'mealType', 'dietaryTags', 'isFavorite', 'notes', 'rating'
    ];
    
    const updates: any = {};
    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const recipe = await Recipe.findOneAndUpdate(
      { _id: req.params.id, userId: req.user?._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }

    res.json(recipe);
  } catch (error: any) {
    console.error('Update recipe error:', error);
    res.status(500).json({ error: 'Failed to update recipe' });
  }
});

// Toggle favorite status
router.patch('/:id/favorite', async (req: AuthRequest, res: Response) => {
  try {
    const recipe = await Recipe.findOne({
      _id: req.params.id,
      userId: req.user?._id,
    });

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }

    recipe.isFavorite = !recipe.isFavorite;
    await recipe.save();

    res.json({ isFavorite: recipe.isFavorite });
  } catch (error: any) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({ error: 'Failed to toggle favorite' });
  }
});

// Delete recipe
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const recipe = await Recipe.findOneAndDelete({
      _id: req.params.id,
      userId: req.user?._id,
    });

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }

    res.json({ message: 'Recipe deleted successfully', _id: recipe._id });
  } catch (error: any) {
    console.error('Delete recipe error:', error);
    res.status(500).json({ error: 'Failed to delete recipe' });
  }
});

export default router;
