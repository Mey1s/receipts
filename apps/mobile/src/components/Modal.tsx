import React from 'react';
import { Modal as RNModal, TouchableWithoutFeedback, ScrollView } from 'react-native';
import styled from 'styled-components/native';
import { theme } from '../theme/theme';
import { X } from 'lucide-react-native';

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  showCloseButton?: boolean;
  fullHeight?: boolean;
}

const Overlay = styled.View`
  flex: 1;
  background-color: rgba(0, 0, 0, 0.5);
  justify-content: flex-end;
`;

const ModalContainer = styled.View<{ fullHeight?: boolean }>`
  background-color: ${theme.colors.surface};
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  max-height: ${props => props.fullHeight ? '90%' : '70%'};
`;

const Header = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: ${theme.spacing.md};
  border-bottom-width: 1px;
  border-bottom-color: #f0f0f0;
`;

const Title = styled.Text`
  font-size: 18px;
  font-weight: bold;
  color: ${theme.colors.text};
`;

const CloseButton = styled.TouchableOpacity`
  padding: ${theme.spacing.sm};
`;

const Content = styled.View`
  padding: ${theme.spacing.md};
`;

const Handle = styled.View`
  width: 40px;
  height: 4px;
  background-color: #e0e0e0;
  border-radius: 2px;
  align-self: center;
  margin-top: ${theme.spacing.sm};
`;

export default function Modal({
  visible,
  onClose,
  title,
  children,
  showCloseButton = true,
  fullHeight = false,
}: ModalProps) {
  return (
    <RNModal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <Overlay>
          <TouchableWithoutFeedback>
            <ModalContainer fullHeight={fullHeight}>
              <Handle />
              {(title || showCloseButton) && (
                <Header>
                  <Title>{title || ''}</Title>
                  {showCloseButton && (
                    <CloseButton onPress={onClose}>
                      <X color={theme.colors.textLight} size={24} />
                    </CloseButton>
                  )}
                </Header>
              )}
              <ScrollView>
                <Content>{children}</Content>
              </ScrollView>
            </ModalContainer>
          </TouchableWithoutFeedback>
        </Overlay>
      </TouchableWithoutFeedback>
    </RNModal>
  );
}

// Confirmation Modal
interface ConfirmModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: 'primary' | 'danger';
}

const ConfirmContainer = styled.View`
  background-color: ${theme.colors.surface};
  border-radius: ${theme.borderRadius.lg};
  padding: ${theme.spacing.lg};
  margin: ${theme.spacing.lg};
`;

const ConfirmTitle = styled.Text`
  font-size: 20px;
  font-weight: bold;
  color: ${theme.colors.text};
  text-align: center;
  margin-bottom: ${theme.spacing.sm};
`;

const ConfirmMessage = styled.Text`
  font-size: 16px;
  color: ${theme.colors.textLight};
  text-align: center;
  margin-bottom: ${theme.spacing.lg};
`;

const ButtonRow = styled.View`
  flex-direction: row;
`;

const ConfirmButton = styled.TouchableOpacity<{ variant?: string }>`
  flex: 1;
  padding: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  align-items: center;
  margin-horizontal: ${theme.spacing.xs};
  background-color: ${props => 
    props.variant === 'danger' ? theme.colors.error :
    props.variant === 'primary' ? theme.colors.primary :
    theme.colors.background};
`;

const ConfirmButtonText = styled.Text<{ variant?: string }>`
  font-size: 16px;
  font-weight: 600;
  color: ${props => 
    props.variant === 'danger' || props.variant === 'primary' ? 'white' :
    theme.colors.text};
`;

const CenterOverlay = styled.View`
  flex: 1;
  background-color: rgba(0, 0, 0, 0.5);
  justify-content: center;
  align-items: center;
`;

export function ConfirmModal({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmVariant = 'primary',
}: ConfirmModalProps) {
  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <CenterOverlay>
          <TouchableWithoutFeedback>
            <ConfirmContainer>
              <ConfirmTitle>{title}</ConfirmTitle>
              <ConfirmMessage>{message}</ConfirmMessage>
              <ButtonRow>
                <ConfirmButton onPress={onClose}>
                  <ConfirmButtonText>{cancelText}</ConfirmButtonText>
                </ConfirmButton>
                <ConfirmButton variant={confirmVariant} onPress={onConfirm}>
                  <ConfirmButtonText variant={confirmVariant}>
                    {confirmText}
                  </ConfirmButtonText>
                </ConfirmButton>
              </ButtonRow>
            </ConfirmContainer>
          </TouchableWithoutFeedback>
        </CenterOverlay>
      </TouchableWithoutFeedback>
    </RNModal>
  );
}
