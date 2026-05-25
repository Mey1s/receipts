import React, { useState } from 'react';
import { 
  ScrollView, 
  Alert, 
  ActivityIndicator, 
  KeyboardAvoidingView, 
  Platform 
} from 'react-native';
import styled from 'styled-components/native';
import { theme } from '../theme/theme';
import { Calendar, Package, Hash, Tag } from 'lucide-react-native';
import apiClient from '../api/client';
import { INVENTORY_CATEGORIES, InventoryItem } from '../types';

const Container = styled.SafeAreaView`
  flex: 1;
  background-color: ${theme.colors.background};
`;

const Form = styled.View`
  padding: ${theme.spacing.md};
`;

const InputGroup = styled.View`
  margin-bottom: ${theme.spacing.lg};
`;

const Label = styled.Text`
  font-size: 14px;
  font-weight: 600;
  color: ${theme.colors.text};
  margin-bottom: ${theme.spacing.sm};
`;

const InputContainer = styled.View`
  flex-direction: row;
  align-items: center;
  background-color: ${theme.colors.surface};
  border-radius: ${theme.borderRadius.md};
  padding: 0 ${theme.spacing.md};
  border-width: 1px;
  border-color: #e0e0e0;
`;

const Input = styled.TextInput`
  flex: 1;
  height: 56px;
  font-size: 16px;
  color: ${theme.colors.text};
  margin-left: ${theme.spacing.sm};
`;

const CategoryGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  margin-top: ${theme.spacing.sm};
`;

const CategoryChip = styled.TouchableOpacity<{ selected?: boolean }>`
  padding: ${theme.spacing.sm} ${theme.spacing.md};
  border-radius: 20px;
  margin-right: ${theme.spacing.sm};
  margin-bottom: ${theme.spacing.sm};
  background-color: ${props => props.selected ? theme.colors.primary : theme.colors.surface};
  border-width: 1px;
  border-color: ${props => props.selected ? theme.colors.primary : '#e0e0e0'};
`;

const CategoryChipText = styled.Text<{ selected?: boolean }>`
  font-size: 14px;
  color: ${props => props.selected ? 'white' : theme.colors.text};
`;

const Button = styled.TouchableOpacity<{ disabled?: boolean; variant?: 'primary' | 'danger' }>`
  background-color: ${props => 
    props.variant === 'danger' ? theme.colors.error :
    props.disabled ? '#ccc' : theme.colors.primary};
  padding: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  align-items: center;
  justify-content: center;
  margin-bottom: ${theme.spacing.md};
  min-height: 56px;
`;

const ButtonText = styled.Text`
  color: white;
  font-size: 18px;
  font-weight: bold;
`;

const DateButton = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  background-color: ${theme.colors.surface};
  border-radius: ${theme.borderRadius.md};
  padding: ${theme.spacing.md};
  border-width: 1px;
  border-color: #e0e0e0;
`;

const DateButtonText = styled.Text`
  flex: 1;
  font-size: 16px;
  color: ${theme.colors.text};
  margin-left: ${theme.spacing.sm};
`;

const DatePickerContainer = styled.View`
  background-color: ${theme.colors.surface};
  border-radius: ${theme.borderRadius.md};
  margin-top: ${theme.spacing.sm};
  overflow: hidden;
`;

const DateOption = styled.TouchableOpacity<{ selected?: boolean }>`
  padding: ${theme.spacing.md};
  border-bottom-width: 1px;
  border-bottom-color: #f0f0f0;
  background-color: ${props => props.selected ? `${theme.colors.primary}10` : 'transparent'};
`;

const DateOptionText = styled.Text<{ selected?: boolean }>`
  font-size: 16px;
  color: ${props => props.selected ? theme.colors.primary : theme.colors.text};
`;

interface AddInventoryScreenProps {
  navigation: any;
  route: {
    params?: {
      item?: InventoryItem;
    };
  };
}

export default function AddInventoryScreen({ navigation, route }: AddInventoryScreenProps) {
  const existingItem = route.params?.item;
  const isEditing = !!existingItem;

  const [name, setName] = useState(existingItem?.name || '');
  const [quantity, setQuantity] = useState(existingItem?.quantity || '');
  const [category, setCategory] = useState(existingItem?.category || 'Other');
  const [barcode, setBarcode] = useState(existingItem?.barcode || '');
  const [expiryDays, setExpiryDays] = useState<number | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const expiryOptions = [
    { label: 'No expiry date', days: null },
    { label: 'Tomorrow', days: 1 },
    { label: '3 days', days: 3 },
    { label: '1 week', days: 7 },
    { label: '2 weeks', days: 14 },
    { label: '1 month', days: 30 },
    { label: '3 months', days: 90 },
  ];

  const getExpiryDate = (): string | undefined => {
    if (expiryDays === null) return undefined;
    const date = new Date();
    date.setDate(date.getDate() + expiryDays);
    return date.toISOString();
  };

  const getExpiryLabel = (): string => {
    if (expiryDays === null) return 'Set expiry date';
    const option = expiryOptions.find(o => o.days === expiryDays);
    return option?.label || `${expiryDays} days`;
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter an item name');
      return;
    }

    if (!quantity.trim()) {
      Alert.alert('Error', 'Please enter a quantity');
      return;
    }

    setSaving(true);
    try {
      const itemData = {
        name: name.trim(),
        quantity: quantity.trim(),
        category,
        barcode: barcode.trim() || undefined,
        expiryDate: getExpiryDate(),
      };

      if (isEditing && existingItem) {
        await apiClient.put(`/inventory/${existingItem._id}`, itemData);
      } else {
        await apiClient.post('/inventory', itemData);
      }

      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!existingItem) return;

    Alert.alert(
      'Delete Item',
      'Are you sure you want to delete this item?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiClient.delete(`/inventory/${existingItem._id}`);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete item');
            }
          },
        },
      ]
    );
  };

  const categories = INVENTORY_CATEGORIES.filter(c => c !== 'All');

  return (
    <Container>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView>
          <Form>
            <InputGroup>
              <Label>Item Name *</Label>
              <InputContainer>
                <Package color={theme.colors.textLight} size={20} />
                <Input
                  placeholder="e.g., Tomatoes"
                  placeholderTextColor={theme.colors.textLight}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              </InputContainer>
            </InputGroup>

            <InputGroup>
              <Label>Quantity *</Label>
              <InputContainer>
                <Hash color={theme.colors.textLight} size={20} />
                <Input
                  placeholder="e.g., 2 lbs, 500g, 3 pieces"
                  placeholderTextColor={theme.colors.textLight}
                  value={quantity}
                  onChangeText={setQuantity}
                />
              </InputContainer>
            </InputGroup>

            <InputGroup>
              <Label>Category</Label>
              <CategoryGrid>
                {categories.map((cat) => (
                  <CategoryChip
                    key={cat}
                    selected={category === cat}
                    onPress={() => setCategory(cat)}
                  >
                    <CategoryChipText selected={category === cat}>
                      {cat}
                    </CategoryChipText>
                  </CategoryChip>
                ))}
              </CategoryGrid>
            </InputGroup>

            <InputGroup>
              <Label>Expiry Date</Label>
              <DateButton onPress={() => setShowDatePicker(!showDatePicker)}>
                <Calendar color={theme.colors.textLight} size={20} />
                <DateButtonText>{getExpiryLabel()}</DateButtonText>
              </DateButton>

              {showDatePicker && (
                <DatePickerContainer>
                  {expiryOptions.map((option) => (
                    <DateOption
                      key={option.label}
                      selected={expiryDays === option.days}
                      onPress={() => {
                        setExpiryDays(option.days);
                        setShowDatePicker(false);
                      }}
                    >
                      <DateOptionText selected={expiryDays === option.days}>
                        {option.label}
                      </DateOptionText>
                    </DateOption>
                  ))}
                </DatePickerContainer>
              )}
            </InputGroup>

            <InputGroup>
              <Label>Barcode (optional)</Label>
              <InputContainer>
                <Tag color={theme.colors.textLight} size={20} />
                <Input
                  placeholder="Scan or enter barcode"
                  placeholderTextColor={theme.colors.textLight}
                  value={barcode}
                  onChangeText={setBarcode}
                  keyboardType="numeric"
                />
              </InputContainer>
            </InputGroup>

            <Button onPress={handleSave} disabled={saving}>
              {saving ? (
                <ActivityIndicator color="white" />
              ) : (
                <ButtonText>{isEditing ? 'Update Item' : 'Add Item'}</ButtonText>
              )}
            </Button>

            {isEditing && (
              <Button variant="danger" onPress={handleDelete}>
                <ButtonText>Delete Item</ButtonText>
              </Button>
            )}
          </Form>
        </ScrollView>
      </KeyboardAvoidingView>
    </Container>
  );
}
