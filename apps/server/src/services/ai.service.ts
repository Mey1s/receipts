import axios from 'axios';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const GOOGLE_VISION_API_KEY = process.env.GOOGLE_VISION_API_KEY;

export interface RecipeRequest {
  ingredients: string[];
  dietaryPreferences: string[];
  servings: number;
  cuisine?: string;
  mealType?: string;
}

export const generateRecipe = async (data: RecipeRequest) => {
  const prompt = `
    Generate a ${data.dietaryPreferences.join(', ')} recipe using these ingredients: ${data.ingredients.join(', ')}.
    For ${data.servings} people, in ${data.cuisine || 'any'} style, for ${data.mealType || 'any meal'}.
    Include:
    - Title
    - Ingredients with quantities
    - Step-by-step instructions
    - Nutritional breakdown (calories, macros)
    - Preparation time
    Return as JSON.
  `;

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4-turbo-preview',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' }
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return JSON.parse(response.data.choices[0].message.content);
  } catch (error) {
    console.error('Error generating recipe:', error);
    throw new Error('Failed to generate recipe');
  }
};

export const detectIngredientsFromImage = async (base64Image: string) => {
  try {
    const response = await axios.post(
      `https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_VISION_API_KEY}`,
      {
        requests: [
          {
            image: { content: base64Image },
            features: [{ type: 'LABEL_DETECTION', maxResults: 10 }]
          }
        ]
      }
    );

    return response.data.responses[0].labelAnnotations.map((label: any) => label.description);
  } catch (error) {
    console.error('Error detecting ingredients:', error);
    throw new Error('Failed to detect ingredients');
  }
};

export const generateRecipeImage = async (title: string) => {
  try {
    const response = await axios.post(
      'https://api.openai.com/v1/images/generations',
      {
        model: 'dall-e-3',
        prompt: `A professional food photography shot of ${title}, appetizing, high resolution.`,
        n: 1,
        size: '1024x1024'
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data.data[0].url;
  } catch (error) {
    console.error('Error generating image:', error);
    return null; // Fallback to placeholder
  }
};
