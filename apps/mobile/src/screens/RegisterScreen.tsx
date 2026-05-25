import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import styled from 'styled-components/native';
import { theme } from '../theme/theme';
import { useAuth } from '../context/AuthContext';
import { ChefHat, Mail, Lock, Eye, EyeOff, User, ArrowLeft } from 'lucide-react-native';

const Container = styled.SafeAreaView`
  flex: 1;
  background-color: ${theme.colors.background};
`;

const Header = styled.View`
  flex-direction: row;
  align-items: center;
  padding: ${theme.spacing.md};
`;

const BackButton = styled.TouchableOpacity`
  padding: ${theme.spacing.sm};
`;

const Content = styled.View`
  flex: 1;
  padding: ${theme.spacing.lg};
`;

const LogoContainer = styled.View`
  align-items: center;
  margin-bottom: ${theme.spacing.lg};
`;

const LogoCircle = styled.View`
  width: 80px;
  height: 80px;
  border-radius: 40px;
  background-color: ${theme.colors.primary};
  justify-content: center;
  align-items: center;
  margin-bottom: ${theme.spacing.md};
`;

const Title = styled.Text`
  font-size: 28px;
  font-weight: bold;
  color: ${theme.colors.text};
`;

const Subtitle = styled.Text`
  font-size: 14px;
  color: ${theme.colors.textLight};
  margin-top: ${theme.spacing.xs};
  text-align: center;
`;

const Form = styled.View`
  margin-bottom: ${theme.spacing.lg};
`;

const InputContainer = styled.View`
  flex-direction: row;
  align-items: center;
  background-color: ${theme.colors.surface};
  border-radius: ${theme.borderRadius.md};
  padding: 0 ${theme.spacing.md};
  margin-bottom: ${theme.spacing.md};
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

const IconButton = styled.TouchableOpacity`
  padding: ${theme.spacing.sm};
`;

const Button = styled.TouchableOpacity<{ disabled?: boolean }>`
  background-color: ${props => props.disabled ? '#ccc' : theme.colors.primary};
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

const PasswordRequirements = styled.View`
  margin-bottom: ${theme.spacing.md};
`;

const RequirementText = styled.Text<{ met?: boolean }>`
  font-size: 12px;
  color: ${props => props.met ? theme.colors.primary : theme.colors.textLight};
  margin-bottom: 4px;
`;

const FooterText = styled.Text`
  text-align: center;
  color: ${theme.colors.textLight};
  font-size: 14px;
`;

const FooterLink = styled.Text`
  color: ${theme.colors.primary};
  font-weight: bold;
`;

const TermsText = styled.Text`
  text-align: center;
  color: ${theme.colors.textLight};
  font-size: 12px;
  margin-top: ${theme.spacing.md};
  line-height: 18px;
`;

interface RegisterScreenProps {
  navigation: any;
}

export default function RegisterScreen({ navigation }: RegisterScreenProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();

  const passwordHasMinLength = password.length >= 6;
  const passwordHasNumber = /\d/.test(password);
  const passwordsMatch = password === confirmPassword && password.length > 0;

  const isFormValid = 
    name.trim().length > 0 &&
    email.trim().length > 0 &&
    passwordHasMinLength &&
    passwordsMatch;

  const handleRegister = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }

    if (!passwordHasMinLength) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    if (!passwordsMatch) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      await register(email.trim(), password, name.trim());
    } catch (error: any) {
      Alert.alert('Registration Failed', error.message || 'Unable to create account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <Header>
          <BackButton onPress={() => navigation.goBack()}>
            <ArrowLeft color={theme.colors.text} size={24} />
          </BackButton>
        </Header>

        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <Content>
            <LogoContainer>
              <LogoCircle>
                <ChefHat color="white" size={40} />
              </LogoCircle>
              <Title>Create Account</Title>
              <Subtitle>Join Kitchen Muse and start creating delicious recipes</Subtitle>
            </LogoContainer>

            <Form>
              <InputContainer>
                <User color={theme.colors.textLight} size={20} />
                <Input
                  placeholder="Full Name"
                  placeholderTextColor={theme.colors.textLight}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              </InputContainer>

              <InputContainer>
                <Mail color={theme.colors.textLight} size={20} />
                <Input
                  placeholder="Email"
                  placeholderTextColor={theme.colors.textLight}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </InputContainer>

              <InputContainer>
                <Lock color={theme.colors.textLight} size={20} />
                <Input
                  placeholder="Password"
                  placeholderTextColor={theme.colors.textLight}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <IconButton onPress={() => setShowPassword(!showPassword)}>
                  {showPassword ? (
                    <EyeOff color={theme.colors.textLight} size={20} />
                  ) : (
                    <Eye color={theme.colors.textLight} size={20} />
                  )}
                </IconButton>
              </InputContainer>

              <InputContainer>
                <Lock color={theme.colors.textLight} size={20} />
                <Input
                  placeholder="Confirm Password"
                  placeholderTextColor={theme.colors.textLight}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                />
                <IconButton onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                  {showConfirmPassword ? (
                    <EyeOff color={theme.colors.textLight} size={20} />
                  ) : (
                    <Eye color={theme.colors.textLight} size={20} />
                  )}
                </IconButton>
              </InputContainer>

              <PasswordRequirements>
                <RequirementText met={passwordHasMinLength}>
                  {passwordHasMinLength ? '✓' : '○'} At least 6 characters
                </RequirementText>
                <RequirementText met={passwordHasNumber}>
                  {passwordHasNumber ? '✓' : '○'} Contains a number (recommended)
                </RequirementText>
                <RequirementText met={passwordsMatch}>
                  {passwordsMatch ? '✓' : '○'} Passwords match
                </RequirementText>
              </PasswordRequirements>

              <Button onPress={handleRegister} disabled={isLoading || !isFormValid}>
                {isLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <ButtonText>Create Account</ButtonText>
                )}
              </Button>
            </Form>

            <FooterText>
              Already have an account?{' '}
              <FooterLink onPress={() => navigation.goBack()}>
                Sign In
              </FooterLink>
            </FooterText>

            <TermsText>
              By creating an account, you agree to our Terms of Service and Privacy Policy
            </TermsText>
          </Content>
        </ScrollView>
      </KeyboardAvoidingView>
    </Container>
  );
}
