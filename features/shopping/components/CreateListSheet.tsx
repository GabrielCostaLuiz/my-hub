// ─── Create List Sheet ──────────────────────────────────────────

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { BottomSheet } from '@/core/components/BottomSheet';
import { AppTextInput } from '@/core/components/TextInput';
import { colors, fontSize, spacing } from '@/core/theme/theme';

interface CreateListSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
}

export function CreateListSheet({ isOpen, onClose, onCreate }: CreateListSheetProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleCreate = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Nome obrigatório');
      return;
    }
    onCreate(trimmed);
    setName('');
    setError('');
    onClose();
  };

  const handleClose = () => {
    setName('');
    setError('');
    onClose();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={handleClose} title="Nova Lista de Compras">
      <AppTextInput
        label="Nome da lista"
        placeholder="Ex: Compras da semana"
        value={name}
        onChangeText={(t) => { setName(t); setError(''); }}
        error={error}
        autoFocus
      />
      <TouchableOpacity
        style={[styles.button, !name.trim() && { opacity: 0.5 }]}
        onPress={() => {
          if (name.trim()) handleCreate();
        }}
        activeOpacity={name.trim() ? 0.8 : 1}
        disabled={!name.trim()}
      >
        <Text style={styles.buttonText}>Criar Lista</Text>
      </TouchableOpacity>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.shop,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  buttonText: {
    color: '#FFF',
    fontSize: fontSize.md,
    fontWeight: '700',
  },
});
