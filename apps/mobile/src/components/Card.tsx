import React from 'react';
import { TouchableOpacityProps } from 'react-native';
import styled from 'styled-components/native';
import { theme } from '../theme/theme';

interface CardProps extends TouchableOpacityProps {
  children: React.ReactNode;
  variant?: 'elevated' | 'outlined' | 'filled';
  padding?: 'none' | 'small' | 'medium' | 'large';
  onPress?: () => void;
}

const getPadding = (padding: string) => {
  switch (padding) {
    case 'none':
      return '0';
    case 'small':
      return theme.spacing.sm;
    case 'large':
      return theme.spacing.lg;
    default:
      return theme.spacing.md;
  }
};

const StyledCard = styled.TouchableOpacity<{
  variant: string;
  cardPadding: string;
}>`
  background-color: ${theme.colors.surface};
  border-radius: ${theme.borderRadius.lg};
  padding: ${props => getPadding(props.cardPadding)};
  ${props => props.variant === 'elevated' && `
    shadow-color: #000;
    shadow-offset: 0px 2px;
    shadow-opacity: 0.1;
    shadow-radius: 4px;
    elevation: 3;
  `}
  ${props => props.variant === 'outlined' && `
    border-width: 1px;
    border-color: #e0e0e0;
  `}
`;

const StaticCard = styled.View<{
  variant: string;
  cardPadding: string;
}>`
  background-color: ${theme.colors.surface};
  border-radius: ${theme.borderRadius.lg};
  padding: ${props => getPadding(props.cardPadding)};
  ${props => props.variant === 'elevated' && `
    shadow-color: #000;
    shadow-offset: 0px 2px;
    shadow-opacity: 0.1;
    shadow-radius: 4px;
    elevation: 3;
  `}
  ${props => props.variant === 'outlined' && `
    border-width: 1px;
    border-color: #e0e0e0;
  `}
`;

export default function Card({
  children,
  variant = 'elevated',
  padding = 'medium',
  onPress,
  ...props
}: CardProps) {
  if (onPress) {
    return (
      <StyledCard
        variant={variant}
        cardPadding={padding}
        onPress={onPress}
        activeOpacity={0.7}
        {...props}
      >
        {children}
      </StyledCard>
    );
  }

  return (
    <StaticCard variant={variant} cardPadding={padding}>
      {children}
    </StaticCard>
  );
}

// Recipe Card Component
interface RecipeCardProps {
  title: string;
  imageUrl?: string;
  prepTime?: number;
  mealType?: string;
  onPress?: () => void;
}

const RecipeCardContainer = styled.TouchableOpacity`
  background-color: ${theme.colors.surface};
  border-radius: ${theme.borderRadius.lg};
  overflow: hidden;
  shadow-color: #000;
  shadow-offset: 0px 2px;
  shadow-opacity: 0.1;
  shadow-radius: 4px;
  elevation: 3;
  margin-bottom: ${theme.spacing.md};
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

const RecipeMeta = styled.Text`
  font-size: 14px;
  color: ${theme.colors.textLight};
  margin-top: 4px;
`;

export function RecipeCard({ title, imageUrl, prepTime, mealType, onPress }: RecipeCardProps) {
  return (
    <RecipeCardContainer onPress={onPress} activeOpacity={0.7}>
      <RecipeImage 
        source={{ 
          uri: imageUrl || 'https://via.placeholder.com/300x150/e0e0e0/9e9e9e?text=No+Image'
        }} 
      />
      <RecipeInfo>
        <RecipeTitle>{title}</RecipeTitle>
        <RecipeMeta>
          {prepTime && `${prepTime} mins`}
          {prepTime && mealType && ' • '}
          {mealType}
        </RecipeMeta>
      </RecipeInfo>
    </RecipeCardContainer>
  );
}

// Inventory Card Component
interface InventoryCardProps {
  name: string;
  quantity: string;
  category: string;
  status: 'EXPIRED' | 'URGENT' | 'OK';
  onPress?: () => void;
}

const InventoryCardContainer = styled.TouchableOpacity<{ status: string }>`
  background-color: ${theme.colors.surface};
  padding: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  flex-direction: row;
  align-items: center;
  border-left-width: 4px;
  border-left-color: ${props => 
    props.status === 'EXPIRED' ? '#9e9e9e' :
    props.status === 'URGENT' ? theme.colors.error : 
    theme.colors.primary};
  margin-bottom: ${theme.spacing.sm};
`;

const InventoryInfo = styled.View`
  flex: 1;
`;

const InventoryName = styled.Text`
  font-size: 16px;
  font-weight: 600;
  color: ${theme.colors.text};
`;

const InventoryDetails = styled.Text`
  font-size: 14px;
  color: ${theme.colors.textLight};
  margin-top: 2px;
`;

export function InventoryCard({ name, quantity, category, status, onPress }: InventoryCardProps) {
  return (
    <InventoryCardContainer status={status} onPress={onPress} activeOpacity={0.7}>
      <InventoryInfo>
        <InventoryName>{name}</InventoryName>
        <InventoryDetails>{quantity} • {category}</InventoryDetails>
      </InventoryInfo>
    </InventoryCardContainer>
  );
}
