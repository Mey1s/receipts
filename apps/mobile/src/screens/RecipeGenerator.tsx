import React, { useState, useEffect } from 'react';
import styled from 'styled-components/native';
import { theme } from '../theme/theme';
import { Plus, Trash2, Wand2, Save, ChevronDown, Users, Clock } from 'lucide-react-native';
import { ScrollView, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import { CUISINE_OPTIONS, MEAL_TYPES, GeneratedRecipe } from '../types';

const Container = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
`;

const InputSection = styled.View`
  padding: ${theme.spacing.md};
  background-color: ${theme.colors.surface};
`;

const SectionLabel = styled.Text`
  font-size: 14px;
  font-weight: 600;
  color: ${theme.colors.textLight};
  margin-bottom: ${theme.spacing.sm};
  text-transform: uppercase;
`;

const InputRow = styled.View`
  flex-direction: row;
  align-items: center;
  margin-bottom: ${theme.spacing.md};
`;

const StyledInput = styled.TextInput`
  flex: 1;
  height: 50px;
  border-width: 1px;
  border-color: #ddd;
  border-radius: ${theme.borderRadius.md};
  padding-left: ${theme.spacing.md};
  padding-right: ${theme.spacing.md};
  margin-right: ${theme.spacing.sm};
  font-size: 16px;
  background-color: white;
`;

const AddButton = styled.TouchableOpacity`
  background-color: ${theme.colors.primary};
  width: 50px;
  height: 50px;
  border-radius: ${theme.borderRadius.md};
  justify-content: center;
  align-items: center;
`;

const TagContainer = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
`;

const Tag = styled.View`
  background-color: ${theme.colors.primary}20;
  border-radius: 20px;
  padding: 8px 12px;
  margin: 4px;
  flex-direction: row;
  align-items: center;
`;

const TagText = styled.Text`
  margin-right: 8px;
  color: ${theme.colors.primary};
  font-weight: 500;
`;

const OptionsSection = styled.View`
  padding: ${theme.spacing.md};
`;

const OptionsRow = styled.View`
  flex-direction: row;
  margin-bottom: ${theme.spacing.md};
`;

const OptionButton = styled.TouchableOpacity<{ selected?: boolean }>`
  flex: 1;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  background-color: ${props => props.selected ? theme.colors.primary : theme.colors.surface};
  padding: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  margin-right: ${theme.spacing.sm};
  border-width: 1px;
  border-color: ${props => props.selected ? theme.colors.primary : '#e0e0e0'};
`;

const OptionButtonText = styled.Text<{ selected?: boolean }>`
  color: ${props => props.selected ? 'white' : theme.colors.text};
  font-weight: 500;
  margin-left: 6px;
`;

const DropdownButton = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  background-color: ${theme.colors.surface};
  padding: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  margin-bottom: ${theme.spacing.sm};
  border-width: 1px;
  border-color: #e0e0e0;
`;

const DropdownText = styled.Text`
  font-size: 16px;
  color: ${theme.colors.text};
`;

const DropdownOptions = styled.View`
  background-color: ${theme.colors.surface};
  border-radius: ${theme.borderRadius.md};
  margin-bottom: ${theme.spacing.md};
  border-width: 1px;
  border-color: #e0e0e0;
  max-height: 200px;
`;

const DropdownOption = styled.TouchableOpacity<{ selected?: boolean }>`
  padding: ${theme.spacing.md};
  border-bottom-width: 1px;
  border-bottom-color: #f0f0f0;
  background-color: ${props => props.selected ? `${theme.colors.primary}10` : 'transparent'};
`;

const DropdownOptionText = styled.Text<{ selected?: boolean }>`
  font-size: 16px;
  color: ${props => props.selected ? theme.colors.primary : theme.colors.text};
`;

const GenerateButton = styled.TouchableOpacity<{ disabled?: boolean }>`
  background-color: ${props => props.disabled ? '#ccc' : theme.colors.secondary};
  margin: ${theme.spacing.md};
  padding: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.lg};
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

const ButtonText = styled.Text`
  color: white;
  font-size: 18px;
  font-weight: bold;
  margin-left: ${theme.spacing.sm};
`;

const RecipeResult = styled.View`
  padding: ${theme.spacing.md};
  background-color: ${theme.colors.surface};
  margin: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.lg};
`;

const RecipeTitle = styled.Text`
  font-size: 24px;
  font-weight: bold;
  margin-bottom: ${theme.spacing.sm};
  color: ${theme.colors.text};
`;

const RecipeDescription = styled.Text`
  font-size: 14px;
  color: ${theme.colors.textLight};
  margin-bottom: ${theme.spacing.md};
  line-height: 20px;
`;

const RecipeMeta = styled.View`
  flex-direction: row;
  margin-bottom: ${theme.spacing.md};
`;

const MetaItem = styled.View`
  flex-direction: row;
  align-items: center;
  margin-right: ${theme.spacing.lg};
`;

const MetaText = styled.Text`
  font-size: 14px;
  color: ${theme.colors.textLight};
  margin-left: 4px;
`;

const StepText = styled.Text`
  font-size: 16px;
  margin-bottom: ${theme.spacing.sm};
  line-height: 24px;
  color: ${theme.colors.text};
`;

const RecipeImage = styled.Image`
  width: 100%;
  height: 200px;
  border-radius: ${theme.borderRadius.md};
  margin-bottom: ${theme.spacing.md};
  background-color: #e0e0e0;
`;

const IngredientItem = styled.View`
  flex-direction: row;
  padding: ${theme.spacing.xs} 0;
`;

const IngredientBullet = styled.View`
  width: 6px;
  height: 6px;
  border-radius: 3px;
  background-color: ${theme.colors.primary};
  margin-right: ${theme.spacing.sm};
  margin-top: 8px;
`;

const IngredientText = styled.Text`
  font-size: 15px;
  color: ${theme.colors.text};
  flex: 1;
`;

const NutritionRow = styled.View`
  flex-direction: row;
  background-color: ${theme.colors.background};
  border-radius: ${theme.borderRadius.md};
  padding: ${theme.spacing.md};
  margin-vertical: ${theme.spacing.md};
`;

const NutritionItem = styled.View`
  flex: 1;
  align-items: center;
`;

const NutritionValue = styled.Text`
  font-size: 18px;
  font-weight: bold;
  color: ${theme.colors.primary};
`;

const NutritionLabel = styled.Text`
  font-size: 11px;
  color: ${theme.colors.textLight};
`;

const SaveButton = styled.TouchableOpacity`
  background-color: ${theme.colors.primary};
  padding: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  flex-direction: row;
  justify-content: center;
  align-items: center;
  margin-top: ${theme.spacing.md};
`;

const SectionTitle = styled.Text`
  font-size: 18px;
  font-weight: bold;
  margin-top: ${theme.spacing.md};
  margin-bottom: ${theme.spacing.sm};
  color: ${theme.colors.text};
`;

interface RecipeGeneratorProps {
  navigation: any;
  route?: {
    params?: {
      ingredients?: string[];
    };
  };
}

export default function RecipeGenerator({ navigation, route }: RecipeGeneratorProps) {
  const { user } = useAuth();
  const [ingredient, setIngredient] = useState('');
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [servings, setServings] = useState(2);
  const [cuisine, setCuisine] = useState<string>('');
  const [mealType, setMealType] = useState<string>('');
  const [showCuisineDropdown, setShowCuisineDropdown] = useState(false);
  const [showMealDropdown, setShowMealDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [recipe, setRecipe] = useState<GeneratedRecipe | null>(null);

  // Load pre-filled ingredients from navigation params
  useEffect(() => {
    if (route?.params?.ingredients && route.params.ingredients.length > 0) {
      setIngredients(route.params.ingredients);
    }
  }, [route?.params?.ingredients]);

  const addIngredient = () => {
    if (ingredient.trim() && !ingredients.includes(ingredient.trim())) {
      setIngredients([...ingredients, ingredient.trim()]);
      setIngredient('');
    }
  };

  const removeIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleGenerate = async () => {
    if (ingredients.length === 0) {
      Alert.alert('No Ingredients', 'Please add at least one ingredient');
      return;
    }

    setLoading(true);
    setRecipe(null);
    
    try {
      const data = await apiClient.post('/recipes/generate', {
        ingredients,
        dietaryPreferences: user?.preferences.dietary || [],
        servings,
        cuisine: cuisine || undefined,
        mealType: mealType || undefined,
      });
      setRecipe(data);
    } catch (error: any) {
      console.error('Error generating recipe:', error);
      Alert.alert('Error', error.message || 'Failed to generate recipe. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!recipe) return;

    setSaving(true);
    try {
      const savedRecipe = await apiClient.post('/recipes', {
        title: recipe.title,
        description: recipe.description,
        ingredients: recipe.ingredients,
        steps: recipe.steps,
        nutrition: recipe.nutrition,
        prepTime: recipe.prepTime,
        cookTime: recipe.cookTime,
        servings: recipe.servings || servings,
        imageUrl: recipe.imageUrl,
        cuisine: recipe.cuisine || cuisine,
        mealType: recipe.mealType || mealType,
        dietaryTags: user?.preferences.dietary || [],
        sourceIngredients: ingredients,
      });
      
      Alert.alert('Saved!', 'Recipe has been saved to your collection.', [
        { text: 'View Recipe', onPress: () => navigation.navigate('RecipeDetail', { recipeId: savedRecipe._id }) },
        { text: 'OK' },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save recipe');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Container>
      <ScrollView>
        <InputSection>
          <SectionLabel>Ingredients</SectionLabel>
          <InputRow>
            <StyledInput 
              placeholder="Add ingredient (e.g. Tomato)" 
              placeholderTextColor={theme.colors.textLight}
              value={ingredient}
              onChangeText={setIngredient}
              onSubmitEditing={addIngredient}
              returnKeyType="done"
            />
            <AddButton onPress={addIngredient}>
              <Plus color="white" size={24} />
            </AddButton>
          </InputRow>
          <TagContainer>
            {ingredients.map((item, index) => (
              <Tag key={index}>
                <TagText>{item}</TagText>
                <TouchableOpacity onPress={() => removeIngredient(index)}>
                  <Trash2 size={16} color={theme.colors.primary} />
                </TouchableOpacity>
              </Tag>
            ))}
          </TagContainer>
        </InputSection>

        <OptionsSection>
          <SectionLabel>Options</SectionLabel>
          
          <OptionsRow>
            {[1, 2, 4, 6].map((num) => (
              <OptionButton 
                key={num}
                selected={servings === num}
                onPress={() => setServings(num)}
                style={{ marginRight: num === 6 ? 0 : 8 }}
              >
                <Users color={servings === num ? 'white' : theme.colors.textLight} size={16} />
                <OptionButtonText selected={servings === num}>{num}</OptionButtonText>
              </OptionButton>
            ))}
          </OptionsRow>

          <DropdownButton onPress={() => { setShowCuisineDropdown(!showCuisineDropdown); setShowMealDropdown(false); }}>
            <DropdownText>{cuisine || 'Select Cuisine (optional)'}</DropdownText>
            <ChevronDown color={theme.colors.textLight} size={20} />
          </DropdownButton>
          {showCuisineDropdown && (
            <DropdownOptions>
              <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
                <DropdownOption onPress={() => { setCuisine(''); setShowCuisineDropdown(false); }}>
                  <DropdownOptionText>Any Cuisine</DropdownOptionText>
                </DropdownOption>
                {CUISINE_OPTIONS.map((c) => (
                  <DropdownOption 
                    key={c} 
                    selected={cuisine === c}
                    onPress={() => { setCuisine(c); setShowCuisineDropdown(false); }}
                  >
                    <DropdownOptionText selected={cuisine === c}>{c}</DropdownOptionText>
                  </DropdownOption>
                ))}
              </ScrollView>
            </DropdownOptions>
          )}

          <DropdownButton onPress={() => { setShowMealDropdown(!showMealDropdown); setShowCuisineDropdown(false); }}>
            <DropdownText>{mealType || 'Select Meal Type (optional)'}</DropdownText>
            <ChevronDown color={theme.colors.textLight} size={20} />
          </DropdownButton>
          {showMealDropdown && (
            <DropdownOptions>
              <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
                <DropdownOption onPress={() => { setMealType(''); setShowMealDropdown(false); }}>
                  <DropdownOptionText>Any Meal</DropdownOptionText>
                </DropdownOption>
                {MEAL_TYPES.map((m) => (
                  <DropdownOption 
                    key={m} 
                    selected={mealType === m}
                    onPress={() => { setMealType(m); setShowMealDropdown(false); }}
                  >
                    <DropdownOptionText selected={mealType === m}>{m}</DropdownOptionText>
                  </DropdownOption>
                ))}
              </ScrollView>
            </DropdownOptions>
          )}
        </OptionsSection>

        <GenerateButton 
          onPress={handleGenerate} 
          disabled={ingredients.length === 0 || loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Wand2 color="white" size={24} />
              <ButtonText>Generate Recipe</ButtonText>
            </>
          )}
        </GenerateButton>

        {recipe && (
          <RecipeResult>
            {recipe.imageUrl && <RecipeImage source={{ uri: recipe.imageUrl }} />}
            <RecipeTitle>{recipe.title}</RecipeTitle>
            
            {recipe.description && (
              <RecipeDescription>{recipe.description}</RecipeDescription>
            )}
            
            <RecipeMeta>
              <MetaItem>
                <Clock color={theme.colors.textLight} size={16} />
                <MetaText>{recipe.prepTime || 30} mins</MetaText>
              </MetaItem>
              <MetaItem>
                <Users color={theme.colors.textLight} size={16} />
                <MetaText>{recipe.servings || servings} servings</MetaText>
              </MetaItem>
            </RecipeMeta>

            {recipe.nutrition && (
              <NutritionRow>
                <NutritionItem>
                  <NutritionValue>{recipe.nutrition.calories}</NutritionValue>
                  <NutritionLabel>Calories</NutritionLabel>
                </NutritionItem>
                <NutritionItem>
                  <NutritionValue>{recipe.nutrition.protein}g</NutritionValue>
                  <NutritionLabel>Protein</NutritionLabel>
                </NutritionItem>
                <NutritionItem>
                  <NutritionValue>{recipe.nutrition.carbs}g</NutritionValue>
                  <NutritionLabel>Carbs</NutritionLabel>
                </NutritionItem>
                <NutritionItem>
                  <NutritionValue>{recipe.nutrition.fat}g</NutritionValue>
                  <NutritionLabel>Fat</NutritionLabel>
                </NutritionItem>
              </NutritionRow>
            )}

            <SectionTitle>Ingredients</SectionTitle>
            {recipe.ingredients?.map((ing, i) => (
              <IngredientItem key={i}>
                <IngredientBullet />
                <IngredientText>{ing.quantity} {ing.unit || ''} {ing.name}</IngredientText>
              </IngredientItem>
            ))}

            <SectionTitle>Instructions</SectionTitle>
            {recipe.steps?.map((step: string, i: number) => (
              <StepText key={i}>{i + 1}. {step}</StepText>
            ))}

            <SaveButton onPress={handleSave} disabled={saving}>
              {saving ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Save color="white" size={20} />
                  <ButtonText>Save Recipe</ButtonText>
                </>
              )}
            </SaveButton>
          </RecipeResult>
        )}
      </ScrollView>
    </Container>
  );
}
