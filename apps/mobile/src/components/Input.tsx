import React, { useState } from 'react';
import { TextInputProps, TouchableOpacity } from 'react-native';
import styled from 'styled-components/native';
import { theme } from '../theme/theme';
import { Eye, EyeOff } from 'lucide-react-native';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  isPassword?: boolean;
}

const Container = styled.View`
  margin-bottom: ${theme.spacing.md};
`;

const Label = styled.Text`
  font-size: 14px;
  font-weight: 600;
  color: ${theme.colors.text};
  margin-bottom: ${theme.spacing.xs};
`;

const InputContainer = styled.View<{ error?: boolean; focused?: boolean }>`
  flex-direction: row;
  align-items: center;
  background-color: ${theme.colors.surface};
  border-radius: ${theme.borderRadius.md};
  border-width: 1px;
  border-color: ${props => 
    props.error ? theme.colors.error : 
    props.focused ? theme.colors.primary : 
    '#e0e0e0'};
  padding: 0 ${theme.spacing.md};
`;

const StyledInput = styled.TextInput`
  flex: 1;
  height: 50px;
  font-size: 16px;
  color: ${theme.colors.text};
  margin-left: ${theme.spacing.sm};
`;

const IconContainer = styled.View`
  margin-right: 4px;
`;

const ErrorText = styled.Text`
  font-size: 12px;
  color: ${theme.colors.error};
  margin-top: 4px;
`;

const PasswordToggle = styled.TouchableOpacity`
  padding: ${theme.spacing.sm};
`;

export default function Input({
  label,
  error,
  icon,
  isPassword = false,
  secureTextEntry,
  ...props
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Container>
      {label && <Label>{label}</Label>}
      <InputContainer error={!!error} focused={focused}>
        {icon && <IconContainer>{icon}</IconContainer>}
        <StyledInput
          placeholderTextColor={theme.colors.textLight}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          secureTextEntry={isPassword ? !showPassword : secureTextEntry}
          {...props}
        />
        {isPassword && (
          <PasswordToggle onPress={() => setShowPassword(!showPassword)}>
            {showPassword ? (
              <EyeOff color={theme.colors.textLight} size={20} />
            ) : (
              <Eye color={theme.colors.textLight} size={20} />
            )}
          </PasswordToggle>
        )}
      </InputContainer>
      {error && <ErrorText>{error}</ErrorText>}
    </Container>
  );
}
