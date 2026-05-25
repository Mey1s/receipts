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
import { ChefHat, Mail, Lock, Eye, EyeOff } from 'lucide-react-native';

const Container = styled.SafeAreaView`
  flex: 1;
  background-color: ${theme.colors.background};
`;

const Content = styled.View`
  flex: 1;
  padding: ${theme.spacing.lg};
  justify-content: center;
`;

const LogoContainer = styled.View`
  align-items: center;
  margin-bottom: ${theme.spacing.xl};
`;

const LogoCircle = styled.View`
  width: 100px;
  height: 100px;
  border-radius: 50px;
  background-color: ${theme.colors.primary};
  justify-content: center;
  align-items: center;
  margin-bottom: ${theme.spacing.md};
`;

const Title = styled.Text`
  font-size: 32px;
  font-weight: bold;
  color: ${theme.colors.text};
`;

const Subtitle = styled.Text`
  font-size: 16px;
  color: ${theme.colors.textLight};
  margin-top: ${theme.spacing.xs};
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

const Button = styled.TouchableOpacity<{ disabled?: boolean; variant?: 'primary' | 'outline' }>`
  background-color: ${props => 
    props.variant === 'outline' ? 'transparent' : 
    props.disabled ? '#ccc' : theme.colors.primary};
  padding: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  align-items: center;
  justify-content: center;
  margin-bottom: ${theme.spacing.md};
  border-width: ${props => props.variant === 'outline' ? '1px' : '0'};
  border-color: ${theme.colors.primary};
  min-height: 56px;
`;

const ButtonText = styled.Text<{ variant?: 'primary' | 'outline' }>`
  color: ${props => props.variant === 'outline' ? theme.colors.primary : 'white'};
  font-size: 18px;
  font-weight: bold;
`;

const Divider = styled.View`
  flex-direction: row;
  align-items: center;
  margin-vertical: ${theme.spacing.lg};
`;

const DividerLine = styled.View`
  flex: 1;
  height: 1px;
  background-color: #e0e0e0;
`;

const DividerText = styled.Text`
  color: ${theme.colors.textLight};
  margin-horizontal: ${theme.spacing.md};
`;

const SocialButton = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  background-color: ${theme.colors.surface};
  padding: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  margin-bottom: ${theme.spacing.sm};
  border-width: 1px;
  border-color: #e0e0e0;
`;

const SocialButtonText = styled.Text`
  font-size: 16px;
  color: ${theme.colors.text};
  margin-left: ${theme.spacing.sm};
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

interface LoginScreenProps {
  navigation: any;
}

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    setIsLoading(true);
    try {
      await login(email.trim(), password);
    } catch (error: any) {
      Alert.alert('Login Failed', error.message || 'Unable to login. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    Alert.alert('Coming Soon', 'Google sign-in will be available soon.');
  };

  const handleAppleLogin = () => {
    Alert.alert('Coming Soon', 'Apple sign-in will be available soon.');
  };

  return (
    <Container>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <Content>
            <LogoContainer>
              <LogoCircle>
                <ChefHat color="white" size={50} />
              </LogoCircle>
              <Title>Kitchen Muse</Title>
              <Subtitle>Your AI-Powered Recipe Creator</Subtitle>
            </LogoContainer>

            <Form>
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

              <Button onPress={handleLogin} disabled={isLoading}>
                {isLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <ButtonText>Sign In</ButtonText>
                )}
              </Button>
            </Form>

            <Divider>
              <DividerLine />
              <DividerText>or continue with</DividerText>
              <DividerLine />
            </Divider>

            <SocialButton onPress={handleGoogleLogin}>
              <SocialButtonText>Continue with Google</SocialButtonText>
            </SocialButton>

            {Platform.OS === 'ios' && (
              <SocialButton onPress={handleAppleLogin}>
                <SocialButtonText>Continue with Apple</SocialButtonText>
              </SocialButton>
            )}

            <FooterText>
              Don't have an account?{' '}
              <FooterLink onPress={() => navigation.navigate('Register')}>
                Sign Up
              </FooterLink>
            </FooterText>
          </Content>
        </ScrollView>
      </KeyboardAvoidingView>
    </Container>
  );
}
