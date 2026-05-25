import React from 'react';
import { ActivityIndicator, TouchableOpacityProps } from 'react-native';
import styled from 'styled-components/native';
import { theme } from '../theme/theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
type ButtonSize = 'small' | 'medium' | 'large';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

const getBackgroundColor = (variant: ButtonVariant, disabled?: boolean) => {
  if (disabled) return '#ccc';
  switch (variant) {
    case 'primary':
      return theme.colors.primary;
    case 'secondary':
      return theme.colors.secondary;
    case 'danger':
      return theme.colors.error;
    case 'outline':
    case 'ghost':
      return 'transparent';
    default:
      return theme.colors.primary;
  }
};

const getBorderColor = (variant: ButtonVariant) => {
  switch (variant) {
    case 'outline':
      return theme.colors.primary;
    case 'danger':
      return theme.colors.error;
    default:
      return 'transparent';
  }
};

const getTextColor = (variant: ButtonVariant) => {
  switch (variant) {
    case 'outline':
    case 'ghost':
      return theme.colors.primary;
    default:
      return 'white';
  }
};

const getPadding = (size: ButtonSize) => {
  switch (size) {
    case 'small':
      return '8px 16px';
    case 'large':
      return '16px 24px';
    default:
      return '12px 20px';
  }
};

const getFontSize = (size: ButtonSize) => {
  switch (size) {
    case 'small':
      return '14px';
    case 'large':
      return '18px';
    default:
      return '16px';
  }
};

const StyledButton = styled.TouchableOpacity<{
  variant: ButtonVariant;
  size: ButtonSize;
  fullWidth?: boolean;
  disabled?: boolean;
}>`
  background-color: ${props => getBackgroundColor(props.variant, props.disabled)};
  border-width: ${props => props.variant === 'outline' ? '1px' : '0'};
  border-color: ${props => getBorderColor(props.variant)};
  border-radius: ${theme.borderRadius.md};
  padding: ${props => getPadding(props.size)};
  flex-direction: row;
  align-items: center;
  justify-content: center;
  width: ${props => props.fullWidth ? '100%' : 'auto'};
  opacity: ${props => props.disabled ? 0.6 : 1};
`;

const ButtonText = styled.Text<{ variant: ButtonVariant; size: ButtonSize }>`
  color: ${props => getTextColor(props.variant)};
  font-size: ${props => getFontSize(props.size)};
  font-weight: 600;
`;

const IconContainer = styled.View`
  margin-right: 8px;
`;

export default function Button({
  title,
  variant = 'primary',
  size = 'medium',
  loading = false,
  icon,
  fullWidth = false,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <StyledButton
      variant={variant}
      size={size}
      fullWidth={fullWidth}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor(variant)} />
      ) : (
        <>
          {icon && <IconContainer>{icon}</IconContainer>}
          <ButtonText variant={variant} size={size}>
            {title}
          </ButtonText>
        </>
      )}
    </StyledButton>
  );
}
