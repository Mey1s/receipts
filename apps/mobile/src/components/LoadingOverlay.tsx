import React from 'react';
import { ActivityIndicator } from 'react-native';
import styled from 'styled-components/native';
import { theme } from '../theme/theme';

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
}

const Overlay = styled.View`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  justify-content: center;
  align-items: center;
  z-index: 999;
`;

const Container = styled.View`
  background-color: ${theme.colors.surface};
  padding: ${theme.spacing.xl};
  border-radius: ${theme.borderRadius.lg};
  align-items: center;
  min-width: 150px;
`;

const Message = styled.Text`
  color: ${theme.colors.text};
  font-size: 16px;
  margin-top: ${theme.spacing.md};
  text-align: center;
`;

export default function LoadingOverlay({ visible, message }: LoadingOverlayProps) {
  if (!visible) return null;

  return (
    <Overlay>
      <Container>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        {message && <Message>{message}</Message>}
      </Container>
    </Overlay>
  );
}

// Full screen loading component
const FullScreenContainer = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  background-color: ${theme.colors.background};
`;

const LoadingText = styled.Text`
  color: ${theme.colors.textLight};
  font-size: 16px;
  margin-top: ${theme.spacing.md};
`;

interface FullScreenLoadingProps {
  message?: string;
}

export function FullScreenLoading({ message = 'Loading...' }: FullScreenLoadingProps) {
  return (
    <FullScreenContainer>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <LoadingText>{message}</LoadingText>
    </FullScreenContainer>
  );
}
