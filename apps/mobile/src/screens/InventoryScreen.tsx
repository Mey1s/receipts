import React, { useEffect, useState, useCallback } from 'react';
import styled from 'styled-components/native';
import { theme } from '../theme/theme';
import { 
  ActivityIndicator, 
  FlatList, 
  View, 
  Text, 
  Alert,
  RefreshControl,
  Animated,
} from 'react-native';
import { 
  Package, 
  AlertTriangle, 
  Plus, 
  Trash2, 
  ChevronRight,
  Filter,
  SortAsc
} from 'lucide-react-native';
import apiClient from '../api/client';
import { InventoryItem, INVENTORY_CATEGORIES } from '../types';
import { Swipeable, GestureHandlerRootView } from 'react-native-gesture-handler';

const Container = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
`;

const Header = styled.View`
  flex-direction: row;
  padding: ${theme.spacing.md};
  background-color: ${theme.colors.surface};
  border-bottom-width: 1px;
  border-bottom-color: #e0e0e0;
`;

const FilterButton = styled.TouchableOpacity<{ active?: boolean }>`
  flex-direction: row;
  align-items: center;
  padding: ${theme.spacing.sm} ${theme.spacing.md};
  background-color: ${props => props.active ? theme.colors.primary : theme.colors.background};
  border-radius: 20px;
  margin-right: ${theme.spacing.sm};
`;

const FilterButtonText = styled.Text<{ active?: boolean }>`
  font-size: 14px;
  color: ${props => props.active ? 'white' : theme.colors.text};
  margin-left: 4px;
`;

const CategoryScroll = styled.ScrollView`
  padding: ${theme.spacing.sm} ${theme.spacing.md};
  background-color: ${theme.colors.surface};
`;

const CategoryChip = styled.TouchableOpacity<{ selected?: boolean }>`
  padding: ${theme.spacing.sm} ${theme.spacing.md};
  background-color: ${props => props.selected ? theme.colors.primary : theme.colors.background};
  border-radius: 20px;
  margin-right: ${theme.spacing.sm};
`;

const CategoryChipText = styled.Text<{ selected?: boolean }>`
  font-size: 14px;
  color: ${props => props.selected ? 'white' : theme.colors.text};
`;

const ItemCard = styled.TouchableOpacity<{ urgent?: boolean; expired?: boolean }>`
  background-color: ${theme.colors.surface};
  padding: ${theme.spacing.md};
  margin: ${theme.spacing.sm} ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  flex-direction: row;
  align-items: center;
  border-left-width: 4px;
  border-left-color: ${props => 
    props.expired ? '#9e9e9e' :
    props.urgent ? theme.colors.error : 
    theme.colors.primary};
`;

const ItemInfo = styled.View`
  flex: 1;
  margin-left: ${theme.spacing.md};
`;

const ItemName = styled.Text`
  font-size: 18px;
  font-weight: bold;
  color: ${theme.colors.text};
`;

const ItemDetails = styled.Text`
  font-size: 14px;
  color: ${theme.colors.textLight};
  margin-top: 2px;
`;

const StatusBadge = styled.View<{ type: 'expired' | 'urgent' | 'ok' }>`
  background-color: ${props => 
    props.type === 'expired' ? '#9e9e9e' :
    props.type === 'urgent' ? theme.colors.error : 
    theme.colors.primary};
  padding: 4px 8px;
  border-radius: 12px;
  margin-top: 4px;
  align-self: flex-start;
`;

const StatusText = styled.Text`
  color: white;
  font-size: 10px;
  font-weight: bold;
`;

const DeleteAction = styled.View`
  background-color: ${theme.colors.error};
  justify-content: center;
  align-items: center;
  width: 80px;
  margin: ${theme.spacing.sm} 0;
  margin-right: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
`;

const FAB = styled.TouchableOpacity`
  position: absolute;
  bottom: ${theme.spacing.lg};
  right: ${theme.spacing.lg};
  width: 60px;
  height: 60px;
  border-radius: 30px;
  background-color: ${theme.colors.primary};
  justify-content: center;
  align-items: center;
  shadow-color: #000;
  shadow-offset: 0px 2px;
  shadow-opacity: 0.25;
  shadow-radius: 4px;
  elevation: 5;
`;

const EmptyState = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: ${theme.spacing.xl};
`;

const EmptyTitle = styled.Text`
  font-size: 20px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-top: ${theme.spacing.md};
`;

const EmptySubtitle = styled.Text`
  font-size: 16px;
  color: ${theme.colors.textLight};
  text-align: center;
  margin-top: ${theme.spacing.sm};
`;

const SummaryBar = styled.View`
  flex-direction: row;
  justify-content: space-around;
  padding: ${theme.spacing.md};
  background-color: ${theme.colors.surface};
  border-bottom-width: 1px;
  border-bottom-color: #e0e0e0;
`;

const SummaryItem = styled.View`
  align-items: center;
`;

const SummaryValue = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${theme.colors.primary};
`;

const SummaryLabel = styled.Text`
  font-size: 12px;
  color: ${theme.colors.textLight};
`;

interface InventoryScreenProps {
  navigation: any;
}

export default function InventoryScreen({ navigation }: InventoryScreenProps) {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'name' | 'expiry' | 'category'>('expiry');

  const fetchInventory = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== 'All') {
        params.append('category', selectedCategory);
      }
      params.append('sortBy', sortBy);
      
      const data = await apiClient.get(`/inventory?${params.toString()}`);
      setItems(data);
    } catch (error) {
      console.error('Error fetching inventory:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory, sortBy]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchInventory();
    });
    return unsubscribe;
  }, [navigation, fetchInventory]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchInventory();
  };

  const handleDelete = async (item: InventoryItem) => {
    Alert.alert(
      'Delete Item',
      `Are you sure you want to delete "${item.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiClient.delete(`/inventory/${item._id}`);
              setItems(items.filter(i => i._id !== item._id));
            } catch (error) {
              Alert.alert('Error', 'Failed to delete item');
            }
          },
        },
      ]
    );
  };

  const handleItemPress = (item: InventoryItem) => {
    navigation.navigate('AddInventory', { item });
  };

  const renderRightActions = (item: InventoryItem) => (
    <DeleteAction>
      <Trash2 color="white" size={24} />
    </DeleteAction>
  );

  const getStatusBadge = (item: InventoryItem) => {
    if (item.isExpired) {
      return <StatusBadge type="expired"><StatusText>EXPIRED</StatusText></StatusBadge>;
    }
    if (item.isExpiringSoon) {
      return <StatusBadge type="urgent"><StatusText>EXPIRING SOON</StatusText></StatusBadge>;
    }
    return null;
  };

  const getExpiryText = (item: InventoryItem) => {
    if (!item.expiryDate) return null;
    const expiry = new Date(item.expiryDate);
    const now = new Date();
    const days = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (days < 0) return `Expired ${Math.abs(days)} days ago`;
    if (days === 0) return 'Expires today';
    if (days === 1) return 'Expires tomorrow';
    return `Expires in ${days} days`;
  };

  const expiringSoonCount = items.filter(i => i.isExpiringSoon).length;
  const expiredCount = items.filter(i => i.isExpired).length;

  if (loading) {
    return (
      <Container style={{ justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </Container>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Container>
        <SummaryBar>
          <SummaryItem>
            <SummaryValue>{items.length}</SummaryValue>
            <SummaryLabel>Total Items</SummaryLabel>
          </SummaryItem>
          <SummaryItem>
            <SummaryValue style={{ color: theme.colors.error }}>{expiringSoonCount}</SummaryValue>
            <SummaryLabel>Expiring Soon</SummaryLabel>
          </SummaryItem>
          <SummaryItem>
            <SummaryValue style={{ color: '#9e9e9e' }}>{expiredCount}</SummaryValue>
            <SummaryLabel>Expired</SummaryLabel>
          </SummaryItem>
        </SummaryBar>

        <CategoryScroll horizontal showsHorizontalScrollIndicator={false}>
          {INVENTORY_CATEGORIES.map((cat) => (
            <CategoryChip
              key={cat}
              selected={selectedCategory === cat}
              onPress={() => setSelectedCategory(cat)}
            >
              <CategoryChipText selected={selectedCategory === cat}>
                {cat}
              </CategoryChipText>
            </CategoryChip>
          ))}
        </CategoryScroll>

        {items.length === 0 ? (
          <EmptyState>
            <Package color={theme.colors.textLight} size={64} />
            <EmptyTitle>Your pantry is empty</EmptyTitle>
            <EmptySubtitle>
              Start adding items to track what's in your kitchen and get recipe suggestions
            </EmptySubtitle>
          </EmptyState>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item._id}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            renderItem={({ item }) => (
              <Swipeable
                renderRightActions={() => renderRightActions(item)}
                onSwipeableRightOpen={() => handleDelete(item)}
              >
                <ItemCard 
                  urgent={item.isExpiringSoon}
                  expired={item.isExpired}
                  onPress={() => handleItemPress(item)}
                >
                  <Package 
                    color={
                      item.isExpired ? '#9e9e9e' :
                      item.isExpiringSoon ? theme.colors.error : 
                      theme.colors.primary
                    } 
                    size={24} 
                  />
                  <ItemInfo>
                    <ItemName>{item.name}</ItemName>
                    <ItemDetails>
                      {item.quantity} • {item.category}
                      {item.expiryDate && ` • ${getExpiryText(item)}`}
                    </ItemDetails>
                    {getStatusBadge(item)}
                  </ItemInfo>
                  <ChevronRight color={theme.colors.textLight} size={20} />
                </ItemCard>
              </Swipeable>
            )}
          />
        )}

        <FAB onPress={() => navigation.navigate('AddInventory')}>
          <Plus color="white" size={28} />
        </FAB>
      </Container>
    </GestureHandlerRootView>
  );
}
