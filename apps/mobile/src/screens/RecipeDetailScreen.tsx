import React, { useEffect, useState } from 'react';
import { ScrollView, ActivityIndicator, Alert, Share } from 'react-native';
import styled from 'styled-components/native';
import { theme } from '../theme/theme';
import { 
  Clock, Users, Heart, Share2, Trash2, 
  ChefHat, Flame, Wheat, Droplet 
} from 'lucide-react-native';
import apiClient from '../api/client';
import { Recipe } from '../types';

const Container = styled.SafeAreaView`
  flex: 1;
  background-color: ${theme.colors.background};
`;

const LoadingContainer = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
`;

const RecipeImage = styled.Image`
  width: 100%;
  height: 250px;
  background-color: #e0e0e0;
`;

const Content = styled.View`
  padding: ${theme.spacing.md};
`;

const Title = styled.Text`
  font-size: 28px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: ${theme.spacing.sm};
`;

const Description = styled.Text`
  font-size: 16px;
  color: ${theme.colors.textLight};
  line-height: 24px;
  margin-bottom: ${theme.spacing.md};
`;

const MetaRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  margin-bottom: ${theme.spacing.lg};
`;

const MetaItem = styled.View`
  flex-direction: row;
  align-items: center;
  margin-right: ${theme.spacing.lg};
  margin-bottom: ${theme.spacing.sm};
`;

const MetaText = styled.Text`
  font-size: 14px;
  color: ${theme.colors.textLight};
  margin-left: 6px;
`;

const ActionsRow = styled.View`
  flex-direction: row;
  justify-content: space-around;
  padding: ${theme.spacing.md};
  border-top-width: 1px;
  border-bottom-width: 1px;
  border-color: #e0e0e0;
  margin-bottom: ${theme.spacing.lg};
`;

const ActionButton = styled.TouchableOpacity`
  align-items: center;
  padding: ${theme.spacing.sm};
`;

const ActionText = styled.Text`
  font-size: 12px;
  color: ${theme.colors.textLight};
  margin-top: 4px;
`;

const Section = styled.View`
  margin-bottom: ${theme.spacing.lg};
`;

const SectionTitle = styled.Text`
  font-size: 20px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: ${theme.spacing.md};
`;

const NutritionGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  background-color: ${theme.colors.surface};
  border-radius: ${theme.borderRadius.md};
  padding: ${theme.spacing.sm};
`;

const NutritionItem = styled.View`
  width: 50%;
  padding: ${theme.spacing.md};
  align-items: center;
`;

const NutritionValue = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${theme.colors.primary};
`;

const NutritionLabel = styled.Text`
  font-size: 12px;
  color: ${theme.colors.textLight};
  margin-top: 4px;
`;

const IngredientItem = styled.View`
  flex-direction: row;
  padding: ${theme.spacing.sm} 0;
  border-bottom-width: 1px;
  border-bottom-color: #f0f0f0;
`;

const IngredientBullet = styled.View`
  width: 8px;
  height: 8px;
  border-radius: 4px;
  background-color: ${theme.colors.primary};
  margin-right: ${theme.spacing.md};
  margin-top: 6px;
`;

const IngredientText = styled.Text`
  flex: 1;
  font-size: 16px;
  color: ${theme.colors.text};
  line-height: 22px;
`;

const StepItem = styled.View`
  flex-direction: row;
  margin-bottom: ${theme.spacing.md};
`;

const StepNumber = styled.View`
  width: 28px;
  height: 28px;
  border-radius: 14px;
  background-color: ${theme.colors.primary};
  justify-content: center;
  align-items: center;
  margin-right: ${theme.spacing.md};
`;

const StepNumberText = styled.Text`
  color: white;
  font-weight: bold;
  font-size: 14px;
`;

const StepText = styled.Text`
  flex: 1;
  font-size: 16px;
  color: ${theme.colors.text};
  line-height: 24px;
`;

const TagsContainer = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  margin-top: ${theme.spacing.sm};
`;

const Tag = styled.View`
  background-color: ${theme.colors.primary}20;
  padding: 6px 12px;
  border-radius: 16px;
  margin-right: ${theme.spacing.sm};
  margin-bottom: ${theme.spacing.sm};
`;

const TagText = styled.Text`
  font-size: 12px;
  color: ${theme.colors.primary};
  font-weight: 600;
`;

interface RecipeDetailScreenProps {
  navigation: any;
  route: {
    params: {
      recipeId: string;
    };
  };
}

export default function RecipeDetailScreen({ navigation, route }: RecipeDetailScreenProps) {
  const { recipeId } = route.params;
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    fetchRecipe();
  }, [recipeId]);

  const fetchRecipe = async () => {
    try {
      const data = await apiClient.get(`/recipes/${recipeId}`);
      setRecipe(data);
      setIsFavorite(data.isFavorite);
    } catch (error) {
      console.error('Error fetching recipe:', error);
      Alert.alert('Error', 'Failed to load recipe');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async () => {
    try {
      const response = await apiClient.patch(`/recipes/${recipeId}/favorite`);
      setIsFavorite(response.isFavorite);
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleShare = async () => {
    if (!recipe) return;
    
    try {
      await Share.share({
        message: `Check out this recipe: ${recipe.title}\n\nIngredients:\n${recipe.ingredients.map(i => `- ${i.quantity} ${i.name}`).join('\n')}`,
        title: recipe.title,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Recipe',
      'Are you sure you want to delete this recipe?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiClient.delete(`/recipes/${recipeId}`);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete recipe');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <Container>
        <LoadingContainer>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </LoadingContainer>
      </Container>
    );
  }

  if (!recipe) {
    return null;
  }

  return (
    <Container>
      <ScrollView>
        <RecipeImage 
          source={{ 
            uri: recipe.imageUrl || 'https://via.placeholder.com/400x250/e0e0e0/9e9e9e?text=No+Image'
          }} 
        />

        <Content>
          <Title>{recipe.title}</Title>
          
          {recipe.description && (
            <Description>{recipe.description}</Description>
          )}

          <MetaRow>
            <MetaItem>
              <Clock color={theme.colors.textLight} size={18} />
              <MetaText>{recipe.prepTime} mins</MetaText>
            </MetaItem>
            <MetaItem>
              <Users color={theme.colors.textLight} size={18} />
              <MetaText>{recipe.servings} servings</MetaText>
            </MetaItem>
            {recipe.cuisine && (
              <MetaItem>
                <ChefHat color={theme.colors.textLight} size={18} />
                <MetaText>{recipe.cuisine}</MetaText>
              </MetaItem>
            )}
          </MetaRow>

          {recipe.dietaryTags && recipe.dietaryTags.length > 0 && (
            <TagsContainer>
              {recipe.dietaryTags.map((tag, index) => (
                <Tag key={index}>
                  <TagText>{tag}</TagText>
                </Tag>
              ))}
            </TagsContainer>
          )}
        </Content>

        <ActionsRow>
          <ActionButton onPress={toggleFavorite}>
            <Heart 
              color={isFavorite ? theme.colors.error : theme.colors.textLight} 
              size={24}
              fill={isFavorite ? theme.colors.error : 'none'}
            />
            <ActionText>{isFavorite ? 'Saved' : 'Save'}</ActionText>
          </ActionButton>
          <ActionButton onPress={handleShare}>
            <Share2 color={theme.colors.textLight} size={24} />
            <ActionText>Share</ActionText>
          </ActionButton>
          <ActionButton onPress={handleDelete}>
            <Trash2 color={theme.colors.error} size={24} />
            <ActionText>Delete</ActionText>
          </ActionButton>
        </ActionsRow>

        <Content>
          {recipe.nutrition && (
            <Section>
              <SectionTitle>Nutrition</SectionTitle>
              <NutritionGrid>
                <NutritionItem>
                  <Flame color={theme.colors.secondary} size={24} />
                  <NutritionValue>{recipe.nutrition.calories}</NutritionValue>
                  <NutritionLabel>Calories</NutritionLabel>
                </NutritionItem>
                <NutritionItem>
                  <Droplet color={theme.colors.primary} size={24} />
                  <NutritionValue>{recipe.nutrition.protein}g</NutritionValue>
                  <NutritionLabel>Protein</NutritionLabel>
                </NutritionItem>
                <NutritionItem>
                  <Wheat color="#FFA000" size={24} />
                  <NutritionValue>{recipe.nutrition.carbs}g</NutritionValue>
                  <NutritionLabel>Carbs</NutritionLabel>
                </NutritionItem>
                <NutritionItem>
                  <Droplet color="#9C27B0" size={24} />
                  <NutritionValue>{recipe.nutrition.fat}g</NutritionValue>
                  <NutritionLabel>Fat</NutritionLabel>
                </NutritionItem>
              </NutritionGrid>
            </Section>
          )}

          <Section>
            <SectionTitle>Ingredients</SectionTitle>
            {recipe.ingredients.map((ingredient, index) => (
              <IngredientItem key={index}>
                <IngredientBullet />
                <IngredientText>
                  {ingredient.quantity} {ingredient.unit || ''} {ingredient.name}
                </IngredientText>
              </IngredientItem>
            ))}
          </Section>

          <Section>
            <SectionTitle>Instructions</SectionTitle>
            {recipe.steps.map((step, index) => (
              <StepItem key={index}>
                <StepNumber>
                  <StepNumberText>{index + 1}</StepNumberText>
                </StepNumber>
                <StepText>{step}</StepText>
              </StepItem>
            ))}
          </Section>
        </Content>
      </ScrollView>
    </Container>
  );
}
