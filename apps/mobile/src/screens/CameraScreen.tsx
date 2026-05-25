import React, { useState, useRef, useEffect } from 'react';
import { View, Alert, ActivityIndicator, TouchableOpacity, Text, ScrollView } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import styled from 'styled-components/native';
import { theme } from '../theme/theme';
import { Camera, Image as ImageIcon, X, Check, Plus, Trash2, Wand2 } from 'lucide-react-native';
import apiClient from '../api/client';

const Container = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
`;

const CameraContainer = styled.View`
  flex: 1;
  background-color: black;
`;

const PermissionContainer = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: ${theme.spacing.xl};
`;

const PermissionText = styled.Text`
  font-size: 16px;
  color: ${theme.colors.textLight};
  text-align: center;
  margin-bottom: ${theme.spacing.lg};
`;

const PermissionButton = styled.TouchableOpacity`
  background-color: ${theme.colors.primary};
  padding: ${theme.spacing.md} ${theme.spacing.xl};
  border-radius: ${theme.borderRadius.md};
`;

const PermissionButtonText = styled.Text`
  color: white;
  font-size: 16px;
  font-weight: 600;
`;

const Controls = styled.View`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: ${theme.spacing.xl};
  flex-direction: row;
  justify-content: space-around;
  align-items: center;
  background-color: rgba(0, 0, 0, 0.5);
`;

const CaptureButton = styled.TouchableOpacity`
  width: 70px;
  height: 70px;
  border-radius: 35px;
  background-color: white;
  justify-content: center;
  align-items: center;
  border-width: 4px;
  border-color: ${theme.colors.primary};
`;

const SideButton = styled.TouchableOpacity`
  width: 50px;
  height: 50px;
  border-radius: 25px;
  background-color: rgba(255, 255, 255, 0.2);
  justify-content: center;
  align-items: center;
`;

const ResultsContainer = styled.View`
  flex: 1;
  padding: ${theme.spacing.md};
`;

const ResultsTitle = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: ${theme.spacing.sm};
`;

const ResultsSubtitle = styled.Text`
  font-size: 14px;
  color: ${theme.colors.textLight};
  margin-bottom: ${theme.spacing.lg};
`;

const IngredientTag = styled.View`
  flex-direction: row;
  align-items: center;
  background-color: ${theme.colors.surface};
  padding: ${theme.spacing.sm} ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  margin-right: ${theme.spacing.sm};
  margin-bottom: ${theme.spacing.sm};
  border-width: 1px;
  border-color: #e0e0e0;
`;

const IngredientText = styled.Text`
  font-size: 14px;
  color: ${theme.colors.text};
  margin-right: ${theme.spacing.sm};
`;

const TagsContainer = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  margin-bottom: ${theme.spacing.lg};
`;

const AddIngredientRow = styled.View`
  flex-direction: row;
  margin-bottom: ${theme.spacing.lg};
`;

const AddInput = styled.TextInput`
  flex: 1;
  height: 48px;
  border-width: 1px;
  border-color: #e0e0e0;
  border-radius: ${theme.borderRadius.md};
  padding-horizontal: ${theme.spacing.md};
  margin-right: ${theme.spacing.sm};
  font-size: 16px;
`;

const AddButton = styled.TouchableOpacity`
  width: 48px;
  height: 48px;
  border-radius: ${theme.borderRadius.md};
  background-color: ${theme.colors.primary};
  justify-content: center;
  align-items: center;
`;

const ActionButton = styled.TouchableOpacity<{ variant?: 'primary' | 'secondary' }>`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  background-color: ${props => props.variant === 'secondary' ? theme.colors.surface : theme.colors.primary};
  margin-bottom: ${theme.spacing.sm};
  border-width: ${props => props.variant === 'secondary' ? '1px' : '0'};
  border-color: ${theme.colors.primary};
`;

const ActionButtonText = styled.Text<{ variant?: 'primary' | 'secondary' }>`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.variant === 'secondary' ? theme.colors.primary : 'white'};
  margin-left: ${theme.spacing.sm};
`;

const LoadingOverlay = styled.View`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  justify-content: center;
  align-items: center;
`;

const LoadingText = styled.Text`
  color: white;
  font-size: 16px;
  margin-top: ${theme.spacing.md};
`;

interface CameraScreenProps {
  navigation: any;
  route: any;
}

export default function CameraScreen({ navigation, route }: CameraScreenProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [detecting, setDetecting] = useState(false);
  const [detectedIngredients, setDetectedIngredients] = useState<string[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [newIngredient, setNewIngredient] = useState('');
  const cameraRef = useRef<CameraView>(null);

  const takePicture = async () => {
    if (!cameraRef.current) return;

    try {
      setDetecting(true);
      const photo = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.5,
      });

      if (photo?.base64) {
        await detectIngredients(photo.base64);
      }
    } catch (error) {
      console.error('Error taking picture:', error);
      Alert.alert('Error', 'Failed to take picture. Please try again.');
    } finally {
      setDetecting(false);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0]?.base64) {
      setDetecting(true);
      await detectIngredients(result.assets[0].base64);
      setDetecting(false);
    }
  };

  const detectIngredients = async (base64Image: string) => {
    try {
      const response = await apiClient.post('/recipes/detect-ingredients', {
        image: base64Image,
      });

      if (response.ingredients && response.ingredients.length > 0) {
        // Filter out generic labels and keep food-related ones
        const foodKeywords = ['food', 'vegetable', 'fruit', 'meat', 'dairy', 'produce', 'ingredient'];
        const filteredIngredients = response.ingredients.filter((item: string) => {
          const lower = item.toLowerCase();
          return !foodKeywords.some(keyword => lower === keyword);
        });
        
        setDetectedIngredients(filteredIngredients);
        setShowResults(true);
      } else {
        Alert.alert('No Ingredients Found', 'Could not detect any ingredients. Try a clearer photo or add items manually.');
        setShowResults(true);
      }
    } catch (error: any) {
      console.error('Error detecting ingredients:', error);
      Alert.alert('Detection Failed', 'Unable to detect ingredients. You can add them manually.');
      setShowResults(true);
    }
  };

  const addIngredient = () => {
    if (newIngredient.trim()) {
      setDetectedIngredients([...detectedIngredients, newIngredient.trim()]);
      setNewIngredient('');
    }
  };

  const removeIngredient = (index: number) => {
    setDetectedIngredients(detectedIngredients.filter((_, i) => i !== index));
  };

  const handleGenerateRecipe = () => {
    navigation.navigate('Recipes', { ingredients: detectedIngredients });
  };

  const handleScanAgain = () => {
    setShowResults(false);
    setDetectedIngredients([]);
  };

  if (!permission) {
    return (
      <Container>
        <PermissionContainer>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </PermissionContainer>
      </Container>
    );
  }

  if (!permission.granted) {
    return (
      <Container>
        <PermissionContainer>
          <Camera color={theme.colors.textLight} size={64} />
          <PermissionText>
            Camera access is needed to scan your fridge and detect ingredients.
          </PermissionText>
          <PermissionButton onPress={requestPermission}>
            <PermissionButtonText>Grant Permission</PermissionButtonText>
          </PermissionButton>
        </PermissionContainer>
      </Container>
    );
  }

  if (showResults) {
    return (
      <Container>
        <ScrollView>
          <ResultsContainer>
            <ResultsTitle>Detected Ingredients</ResultsTitle>
            <ResultsSubtitle>
              {detectedIngredients.length > 0 
                ? 'Review and edit the detected ingredients, then generate a recipe!'
                : 'No ingredients detected. Add them manually below.'}
            </ResultsSubtitle>

            <TagsContainer>
              {detectedIngredients.map((ingredient, index) => (
                <IngredientTag key={index}>
                  <IngredientText>{ingredient}</IngredientText>
                  <TouchableOpacity onPress={() => removeIngredient(index)}>
                    <X color={theme.colors.textLight} size={16} />
                  </TouchableOpacity>
                </IngredientTag>
              ))}
            </TagsContainer>

            <AddIngredientRow>
              <AddInput
                placeholder="Add ingredient..."
                value={newIngredient}
                onChangeText={setNewIngredient}
                onSubmitEditing={addIngredient}
                placeholderTextColor={theme.colors.textLight}
              />
              <AddButton onPress={addIngredient}>
                <Plus color="white" size={24} />
              </AddButton>
            </AddIngredientRow>

            <ActionButton 
              onPress={handleGenerateRecipe}
              disabled={detectedIngredients.length === 0}
              style={{ opacity: detectedIngredients.length === 0 ? 0.5 : 1 }}
            >
              <Wand2 color="white" size={20} />
              <ActionButtonText>Generate Recipe</ActionButtonText>
            </ActionButton>

            <ActionButton variant="secondary" onPress={handleScanAgain}>
              <Camera color={theme.colors.primary} size={20} />
              <ActionButtonText variant="secondary">Scan Again</ActionButtonText>
            </ActionButton>
          </ResultsContainer>
        </ScrollView>
      </Container>
    );
  }

  return (
    <Container>
      <CameraContainer>
        <CameraView
          ref={cameraRef}
          style={{ flex: 1 }}
          facing="back"
        >
          <Controls>
            <SideButton onPress={pickImage}>
              <ImageIcon color="white" size={24} />
            </SideButton>
            
            <CaptureButton onPress={takePicture}>
              <Camera color={theme.colors.primary} size={30} />
            </CaptureButton>
            
            <SideButton onPress={() => navigation.goBack()}>
              <X color="white" size={24} />
            </SideButton>
          </Controls>
        </CameraView>

        {detecting && (
          <LoadingOverlay>
            <ActivityIndicator size="large" color="white" />
            <LoadingText>Detecting ingredients...</LoadingText>
          </LoadingOverlay>
        )}
      </CameraContainer>
    </Container>
  );
}
