import React, { useState } from 'react';
import { ScrollView, Alert, ActivityIndicator, Switch } from 'react-native';
import styled from 'styled-components/native';
import { theme } from '../theme/theme';
import { useAuth } from '../context/AuthContext';
import { 
  User, Settings, LogOut, ChevronRight, Heart, 
  Leaf, AlertTriangle, Globe, Target, Crown
} from 'lucide-react-native';
import { DIETARY_OPTIONS, CUISINE_OPTIONS, HEALTH_GOALS } from '../types';

const Container = styled.SafeAreaView`
  flex: 1;
  background-color: ${theme.colors.background};
`;

const Header = styled.View`
  background-color: ${theme.colors.primary};
  padding: ${theme.spacing.xl};
  align-items: center;
`;

const Avatar = styled.View`
  width: 80px;
  height: 80px;
  border-radius: 40px;
  background-color: rgba(255, 255, 255, 0.2);
  justify-content: center;
  align-items: center;
  margin-bottom: ${theme.spacing.md};
`;

const UserName = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: white;
`;

const UserEmail = styled.Text`
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin-top: 4px;
`;

const PremiumBadge = styled.View`
  flex-direction: row;
  align-items: center;
  background-color: rgba(255, 215, 0, 0.2);
  padding: 6px 12px;
  border-radius: 20px;
  margin-top: ${theme.spacing.sm};
`;

const PremiumText = styled.Text`
  color: #FFD700;
  font-size: 12px;
  font-weight: bold;
  margin-left: 4px;
`;

const Section = styled.View`
  margin-top: ${theme.spacing.md};
`;

const SectionTitle = styled.Text`
  font-size: 14px;
  font-weight: 600;
  color: ${theme.colors.textLight};
  text-transform: uppercase;
  padding: ${theme.spacing.sm} ${theme.spacing.md};
`;

const Card = styled.View`
  background-color: ${theme.colors.surface};
  margin-horizontal: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  overflow: hidden;
`;

const MenuItem = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  padding: ${theme.spacing.md};
  border-bottom-width: 1px;
  border-bottom-color: #f0f0f0;
`;

const MenuItemLast = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  padding: ${theme.spacing.md};
`;

const MenuIcon = styled.View`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  justify-content: center;
  align-items: center;
  margin-right: ${theme.spacing.md};
`;

const MenuContent = styled.View`
  flex: 1;
`;

const MenuTitle = styled.Text`
  font-size: 16px;
  color: ${theme.colors.text};
`;

const MenuSubtitle = styled.Text`
  font-size: 12px;
  color: ${theme.colors.textLight};
  margin-top: 2px;
`;

const LogoutButton = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  margin: ${theme.spacing.lg} ${theme.spacing.md};
  padding: ${theme.spacing.md};
  background-color: ${theme.colors.surface};
  border-radius: ${theme.borderRadius.md};
  border-width: 1px;
  border-color: ${theme.colors.error};
`;

const LogoutText = styled.Text`
  color: ${theme.colors.error};
  font-size: 16px;
  font-weight: 600;
  margin-left: ${theme.spacing.sm};
`;

// Modal for preferences
const ModalOverlay = styled.View`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  justify-content: flex-end;
`;

const ModalContent = styled.View`
  background-color: ${theme.colors.surface};
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  max-height: 70%;
`;

const ModalHeader = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: ${theme.spacing.md};
  border-bottom-width: 1px;
  border-bottom-color: #f0f0f0;
`;

const ModalTitle = styled.Text`
  font-size: 18px;
  font-weight: bold;
  color: ${theme.colors.text};
`;

const ModalButton = styled.TouchableOpacity`
  padding: ${theme.spacing.sm};
`;

const ModalButtonText = styled.Text`
  color: ${theme.colors.primary};
  font-size: 16px;
  font-weight: 600;
`;

const OptionItem = styled.TouchableOpacity<{ selected?: boolean }>`
  flex-direction: row;
  align-items: center;
  padding: ${theme.spacing.md};
  background-color: ${props => props.selected ? `${theme.colors.primary}10` : 'transparent'};
  border-bottom-width: 1px;
  border-bottom-color: #f0f0f0;
`;

const OptionText = styled.Text<{ selected?: boolean }>`
  flex: 1;
  font-size: 16px;
  color: ${props => props.selected ? theme.colors.primary : theme.colors.text};
`;

const Checkbox = styled.View<{ checked?: boolean }>`
  width: 24px;
  height: 24px;
  border-radius: 4px;
  border-width: 2px;
  border-color: ${props => props.checked ? theme.colors.primary : '#ddd'};
  background-color: ${props => props.checked ? theme.colors.primary : 'transparent'};
  justify-content: center;
  align-items: center;
`;

const CheckboxText = styled.Text`
  color: white;
  font-size: 14px;
  font-weight: bold;
`;

type ModalType = 'dietary' | 'allergies' | 'cuisines' | 'goals' | null;

export default function ProfileScreen() {
  const { user, logout, updatePreferences, isLoading } = useAuth();
  const [modalType, setModalType] = useState<ModalType>(null);
  const [saving, setSaving] = useState(false);
  const [tempSelections, setTempSelections] = useState<string[]>([]);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  const openModal = (type: ModalType, currentValues: string[]) => {
    setTempSelections([...currentValues]);
    setModalType(type);
  };

  const toggleSelection = (item: string) => {
    setTempSelections(prev => 
      prev.includes(item) 
        ? prev.filter(i => i !== item)
        : [...prev, item]
    );
  };

  const saveSelections = async () => {
    if (!modalType) return;
    
    setSaving(true);
    try {
      const updateKey = {
        dietary: 'dietary',
        allergies: 'allergies',
        cuisines: 'favoriteCuisines',
        goals: 'healthGoals',
      }[modalType];
      
      await updatePreferences({ [updateKey]: tempSelections });
      setModalType(null);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  const getModalOptions = (): string[] => {
    switch (modalType) {
      case 'dietary':
        return [...DIETARY_OPTIONS];
      case 'cuisines':
        return [...CUISINE_OPTIONS];
      case 'goals':
        return [...HEALTH_GOALS];
      case 'allergies':
        return ['Dairy', 'Eggs', 'Gluten', 'Peanuts', 'Tree Nuts', 'Soy', 'Shellfish', 'Fish', 'Wheat', 'Sesame'];
      default:
        return [];
    }
  };

  const getModalTitle = (): string => {
    switch (modalType) {
      case 'dietary':
        return 'Dietary Preferences';
      case 'cuisines':
        return 'Favorite Cuisines';
      case 'goals':
        return 'Health Goals';
      case 'allergies':
        return 'Allergies';
      default:
        return '';
    }
  };

  if (!user) {
    return (
      <Container style={{ justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </Container>
    );
  }

  return (
    <Container>
      <ScrollView>
        <Header>
          <Avatar>
            <User color="white" size={40} />
          </Avatar>
          <UserName>{user.name}</UserName>
          <UserEmail>{user.email}</UserEmail>
          {user.isPremium && (
            <PremiumBadge>
              <Crown color="#FFD700" size={14} />
              <PremiumText>Premium Member</PremiumText>
            </PremiumBadge>
          )}
        </Header>

        <Section>
          <SectionTitle>Preferences</SectionTitle>
          <Card>
            <MenuItem onPress={() => openModal('dietary', user.preferences.dietary)}>
              <MenuIcon style={{ backgroundColor: `${theme.colors.primary}20` }}>
                <Leaf color={theme.colors.primary} size={20} />
              </MenuIcon>
              <MenuContent>
                <MenuTitle>Dietary Preferences</MenuTitle>
                <MenuSubtitle>
                  {user.preferences.dietary.length > 0 
                    ? user.preferences.dietary.slice(0, 2).join(', ') + (user.preferences.dietary.length > 2 ? '...' : '')
                    : 'None selected'}
                </MenuSubtitle>
              </MenuContent>
              <ChevronRight color={theme.colors.textLight} size={20} />
            </MenuItem>

            <MenuItem onPress={() => openModal('allergies', user.preferences.allergies)}>
              <MenuIcon style={{ backgroundColor: `${theme.colors.error}20` }}>
                <AlertTriangle color={theme.colors.error} size={20} />
              </MenuIcon>
              <MenuContent>
                <MenuTitle>Allergies</MenuTitle>
                <MenuSubtitle>
                  {user.preferences.allergies.length > 0 
                    ? user.preferences.allergies.slice(0, 2).join(', ') + (user.preferences.allergies.length > 2 ? '...' : '')
                    : 'None selected'}
                </MenuSubtitle>
              </MenuContent>
              <ChevronRight color={theme.colors.textLight} size={20} />
            </MenuItem>

            <MenuItem onPress={() => openModal('cuisines', user.preferences.favoriteCuisines)}>
              <MenuIcon style={{ backgroundColor: `${theme.colors.secondary}20` }}>
                <Globe color={theme.colors.secondary} size={20} />
              </MenuIcon>
              <MenuContent>
                <MenuTitle>Favorite Cuisines</MenuTitle>
                <MenuSubtitle>
                  {user.preferences.favoriteCuisines.length > 0 
                    ? user.preferences.favoriteCuisines.slice(0, 2).join(', ') + (user.preferences.favoriteCuisines.length > 2 ? '...' : '')
                    : 'None selected'}
                </MenuSubtitle>
              </MenuContent>
              <ChevronRight color={theme.colors.textLight} size={20} />
            </MenuItem>

            <MenuItemLast onPress={() => openModal('goals', user.preferences.healthGoals)}>
              <MenuIcon style={{ backgroundColor: `${theme.colors.primary}20` }}>
                <Target color={theme.colors.primary} size={20} />
              </MenuIcon>
              <MenuContent>
                <MenuTitle>Health Goals</MenuTitle>
                <MenuSubtitle>
                  {user.preferences.healthGoals.length > 0 
                    ? user.preferences.healthGoals.slice(0, 2).join(', ') + (user.preferences.healthGoals.length > 2 ? '...' : '')
                    : 'None selected'}
                </MenuSubtitle>
              </MenuContent>
              <ChevronRight color={theme.colors.textLight} size={20} />
            </MenuItemLast>
          </Card>
        </Section>

        <Section>
          <SectionTitle>Account</SectionTitle>
          <Card>
            <MenuItem onPress={() => Alert.alert('Coming Soon', 'Subscription management will be available soon.')}>
              <MenuIcon style={{ backgroundColor: '#FFD70020' }}>
                <Crown color="#FFD700" size={20} />
              </MenuIcon>
              <MenuContent>
                <MenuTitle>Subscription</MenuTitle>
                <MenuSubtitle>{user.isPremium ? 'Premium Plan' : 'Free Plan'}</MenuSubtitle>
              </MenuContent>
              <ChevronRight color={theme.colors.textLight} size={20} />
            </MenuItem>

            <MenuItemLast onPress={() => Alert.alert('Coming Soon', 'Settings will be available soon.')}>
              <MenuIcon style={{ backgroundColor: '#9E9E9E20' }}>
                <Settings color="#9E9E9E" size={20} />
              </MenuIcon>
              <MenuContent>
                <MenuTitle>Settings</MenuTitle>
                <MenuSubtitle>Notifications, privacy & more</MenuSubtitle>
              </MenuContent>
              <ChevronRight color={theme.colors.textLight} size={20} />
            </MenuItemLast>
          </Card>
        </Section>

        <LogoutButton onPress={handleLogout}>
          <LogOut color={theme.colors.error} size={20} />
          <LogoutText>Logout</LogoutText>
        </LogoutButton>
      </ScrollView>

      {modalType && (
        <ModalOverlay>
          <ModalContent>
            <ModalHeader>
              <ModalButton onPress={() => setModalType(null)}>
                <ModalButtonText>Cancel</ModalButtonText>
              </ModalButton>
              <ModalTitle>{getModalTitle()}</ModalTitle>
              <ModalButton onPress={saveSelections} disabled={saving}>
                {saving ? (
                  <ActivityIndicator size="small" color={theme.colors.primary} />
                ) : (
                  <ModalButtonText>Save</ModalButtonText>
                )}
              </ModalButton>
            </ModalHeader>
            <ScrollView>
              {getModalOptions().map((option) => (
                <OptionItem 
                  key={option} 
                  selected={tempSelections.includes(option)}
                  onPress={() => toggleSelection(option)}
                >
                  <OptionText selected={tempSelections.includes(option)}>{option}</OptionText>
                  <Checkbox checked={tempSelections.includes(option)}>
                    {tempSelections.includes(option) && <CheckboxText>✓</CheckboxText>}
                  </Checkbox>
                </OptionItem>
              ))}
            </ScrollView>
          </ModalContent>
        </ModalOverlay>
      )}
    </Container>
  );
}
