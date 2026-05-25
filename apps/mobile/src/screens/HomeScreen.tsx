import React, { useEffect, useState, useCallback } from 'react';
import { ScrollView, RefreshControl, ActivityIndicator, TouchableOpacity, View, Text } from 'react-native';
import styled from 'styled-components/native';
import { theme } from '../theme/theme';
import { Search, Camera, Zap, Clock, AlertTriangle, ChevronRight } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/client';
import { Recipe, InventoryItem } from '../types';

const Container = styled.SafeAreaView`
  flex: 1;
  background-color: ${theme.colors.background};
`;

const Header = styled.View`
  padding: ${theme.spacing.lg};
  background-color: ${theme.colors.primary};
`;

const Greeting = styled.Text`
  font-size: 16px;
  color: rgba(255, 255, 255, 0.8);
`;

const Title = styled.Text`
  font-size: 28px;
  font-weight: bold;
  color: white;
  margin-top: 4px;
`;

const Subtitle = styled.Text`
  font-size: 14px;
  color: ${theme.colors.textLight};
  margin-top: ${theme.spacing.xs};
`;

const QuickActions = styled.View`
  flex-direction: row;
  justify-content: space-between;
  padding: ${theme.spacing.md};
  margin-top: -30px;
`;

const ActionButton = styled.TouchableOpacity`
  background-color: ${theme.colors.surface};
  padding: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.lg};
  align-items: center;
  width: 30%;
  shadow-color: #000;
  shadow-offset: 0px 2px;
  shadow-opacity: 0.1;
  shadow-radius: 4px;
  elevation: 3;
`;

const ActionText = styled.Text`
  margin-top: ${theme.spacing.sm};
  font-size: 12px;
  color: ${theme.colors.text};
  font-weight: 600;
`;

const Section = styled.View`
  padding: ${theme.spacing.md};
`;

const SectionHeader = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${theme.spacing.md};
`;

const SectionTitle = styled.Text`
  font-size: 20px;
  font-weight: bold;
  color: ${theme.colors.text};
`;

const SeeAllText = styled.Text`
  font-size: 14px;
  color: ${theme.colors.primary};
  font-weight: 600;
`;

const RecipeCard = styled.TouchableOpacity`
  background-color: ${theme.colors.surface};
  border-radius: ${theme.borderRadius.lg};
  overflow: hidden;
  margin-bottom: ${theme.spacing.md};
  shadow-color: #000;
  shadow-offset: 0px 2px;
  shadow-opacity: 0.05;
  shadow-radius: 4px;
  elevation: 2;
`;

const RecipeImage = styled.Image`
  width: 100%;
  height: 150px;
  background-color: #e0e0e0;
`;

const RecipeInfo = styled.View`
  padding: ${theme.spacing.md};
`;

const RecipeTitle = styled.Text`
  font-size: 18px;
  font-weight: bold;
  color: ${theme.colors.text};
`;

const RecipeMeta = styled.View`
  flex-direction: row;
  align-items: center;
  margin-top: 6px;
`;

const RecipeMetaText = styled.Text`
  font-size: 14px;
  color: ${theme.colors.textLight};
  margin-left: 4px;
  margin-right: ${theme.spacing.md};
`;

const AlertCard = styled.TouchableOpacity`
  background-color: ${theme.colors.error}10;
  border-radius: ${theme.borderRadius.md};
  padding: ${theme.spacing.md};
  flex-direction: row;
  align-items: center;
  margin-bottom: ${theme.spacing.md};
  border-width: 1px;
  border-color: ${theme.colors.error}30;
`;

const AlertContent = styled.View`
  flex: 1;
  margin-left: ${theme.spacing.md};
`;

const AlertTitle = styled.Text`
  font-size: 16px;
  font-weight: 600;
  color: ${theme.colors.error};
`;

const AlertSubtitle = styled.Text`
  font-size: 13px;
  color: ${theme.colors.textLight};
  margin-top: 2px;
`;

const EmptyState = styled.View`
  align-items: center;
  padding: ${theme.spacing.xl};
`;

const EmptyText = styled.Text`
  font-size: 16px;
  color: ${theme.colors.textLight};
  text-align: center;
  margin-top: ${theme.spacing.md};
`;

const EmptyButton = styled.TouchableOpacity`
  background-color: ${theme.colors.primary};
  padding: ${theme.spacing.md} ${theme.spacing.xl};
  border-radius: ${theme.borderRadius.md};
  margin-top: ${theme.spacing.md};
`;

const EmptyButtonText = styled.Text`
  color: white;
  font-size: 16px;
  font-weight: 600;
`;

interface HomeScreenProps {
  navigation: any;
}

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { user } = useAuth();
  const [recentRecipes, setRecentRecipes] = useState<Recipe[]>([]);
  const [expiringItems, setExpiringItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [recipesRes, inventoryRes] = await Promise.all([
        apiClient.get('/recipes/recent?limit=3').catch(() => []),
        apiClient.get('/inventory?expiringSoon=true').catch(() => []),
      ]);
      setRecentRecipes(recipesRes || []);
      setExpiringItems((inventoryRes || []).slice(0, 3));
    } catch (error) {
      console.error('Error fetching home data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const handleScanFridge = () => {
    navigation.navigate('Camera');
  };

  const handleSearch = () => {
    navigation.navigate('Recipes');
  };

  const handleQuickRecipe = () => {
    // Navigate to recipes with expiring ingredients pre-filled
    const expiringIngredients = expiringItems.map(item => item.name);
    navigation.navigate('Recipes', { ingredients: expiringIngredients });
  };

  const handleRecipePress = (recipe: Recipe) => {
    navigation.navigate('RecipeDetail', { recipeId: recipe._id });
  };

  const handleExpiringPress = () => {
    navigation.navigate('Inventory');
  };

  return (
    <Container>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Header>
          <Greeting>{getGreeting()}, {user?.name?.split(' ')[0] || 'Chef'}!</Greeting>
          <Title>Kitchen Muse</Title>
        </Header>

        <QuickActions>
          <ActionButton onPress={handleScanFridge}>
            <Camera color={theme.colors.primary} size={24} />
            <ActionText>Scan Fridge</ActionText>
          </ActionButton>
          <ActionButton onPress={handleSearch}>
            <Search color={theme.colors.primary} size={24} />
            <ActionText>New Recipe</ActionText>
          </ActionButton>
          <ActionButton onPress={handleQuickRecipe}>
            <Zap color={theme.colors.secondary} size={24} />
            <ActionText>Quick Recipe</ActionText>
          </ActionButton>
        </QuickActions>

        {expiringItems.length > 0 && (
          <Section>
            <AlertCard onPress={handleExpiringPress}>
              <AlertTriangle color={theme.colors.error} size={24} />
              <AlertContent>
                <AlertTitle>{expiringItems.length} item{expiringItems.length > 1 ? 's' : ''} expiring soon</AlertTitle>
                <AlertSubtitle>
                  {expiringItems.map(i => i.name).slice(0, 2).join(', ')}
                  {expiringItems.length > 2 ? ` +${expiringItems.length - 2} more` : ''}
                </AlertSubtitle>
              </AlertContent>
              <ChevronRight color={theme.colors.textLight} size={20} />
            </AlertCard>
          </Section>
        )}

        <Section>
          <SectionHeader>
            <SectionTitle>Recent Recipes</SectionTitle>
            {recentRecipes.length > 0 && (
              <TouchableOpacity onPress={() => navigation.navigate('Recipes')}>
                <SeeAllText>See All</SeeAllText>
              </TouchableOpacity>
            )}
          </SectionHeader>

          {loading ? (
            <ActivityIndicator size="large" color={theme.colors.primary} />
          ) : recentRecipes.length > 0 ? (
            recentRecipes.map((recipe) => (
              <RecipeCard key={recipe._id} onPress={() => handleRecipePress(recipe)}>
                <RecipeImage 
                  source={{ 
                    uri: recipe.imageUrl || 'https://via.placeholder.com/300x150/e0e0e0/9e9e9e?text=No+Image'
                  }} 
                />
                <RecipeInfo>
                  <RecipeTitle>{recipe.title}</RecipeTitle>
                  <RecipeMeta>
                    <Clock color={theme.colors.textLight} size={14} />
                    <RecipeMetaText>{recipe.prepTime} mins</RecipeMetaText>
                    {recipe.mealType && (
                      <RecipeMetaText>• {recipe.mealType}</RecipeMetaText>
                    )}
                  </RecipeMeta>
                </RecipeInfo>
              </RecipeCard>
            ))
          ) : (
            <EmptyState>
              <Zap color={theme.colors.textLight} size={48} />
              <EmptyText>No recipes yet. Create your first recipe!</EmptyText>
              <EmptyButton onPress={handleSearch}>
                <EmptyButtonText>Create Recipe</EmptyButtonText>
              </EmptyButton>
            </EmptyState>
          )}
        </Section>
      </ScrollView>
    </Container>
  );
}
