import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, Alert, LayoutAnimation, Platform, UIManager, Clipboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/core/theme/theme';
import { useHomeStore } from '../stores/homeStore';
import type { QuickTaskWithItems, QuickNote } from '../types/home.types';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export function TasksNotesCard() {
  const { 
    taskLists, 
    notes, 
    loadTaskLists, 
    loadNotes, 
    createTaskList, 
    deleteTaskList, 
    addTaskItem, 
    toggleTaskItem, 
    deleteTaskItem, 
    createNote, 
    updateNote, 
    deleteNote 
  } = useHomeStore();

  const [expandedTask, setExpandedTask] = useState<number | null>(null);
  const [expandedNote, setExpandedNote] = useState<number | null>(null);
  
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  const [isCreatingTaskSet, setIsCreatingTaskSet] = useState(false);
  const [taskSetTitle, setTaskSetTitle] = useState('');

  const [addingToSetId, setAddingToSetId] = useState<number | null>(null);
  const [newTaskText, setNewTaskText] = useState('');

  useEffect(() => {
    loadTaskLists();
    loadNotes();
  }, []);

  const toggleTaskExpand = (id: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedTask(expandedTask === id ? null : id);
  };

  const toggleNoteExpand = (id: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedNote(expandedNote === id ? null : id);
  };

  const handleCreateTaskList = () => {
    if (!taskSetTitle.trim()) {
        setIsCreatingTaskSet(false);
        return;
    }
    createTaskList(taskSetTitle.trim()).then(() => {
        setIsCreatingTaskSet(false);
        setTaskSetTitle('');
    });
  };

  const handleAddTaskToRecent = (taskId: number) => {
    if (!newTaskText.trim()) {
        setAddingToSetId(null);
        return;
    }
    addTaskItem(taskId, newTaskText.trim()).then(() => {
        setAddingToSetId(null);
        setNewTaskText('');
    });
  };

  const handleCreateNote = () => {
    setEditingNoteId(-1); // Unique ID for new note
    setNoteTitle('');
    setNoteContent('');
    setExpandedNote(null);
  };

  const handleSaveNote = () => {
    if (!noteTitle.trim() && !noteContent.trim()) {
        setEditingNoteId(null);
        return;
    }

    if (editingNoteId === -1) {
        createNote(noteTitle.trim() || 'Sem título', noteContent.trim());
    } else if (editingNoteId !== null) {
        updateNote(editingNoteId, noteTitle.trim() || 'Sem título', noteContent.trim());
    }
    setEditingNoteId(null);
  };

  const startEditNote = (note: QuickNote) => {
    setEditingNoteId(note.id);
    setNoteTitle(note.title);
    setNoteContent(note.content);
  };

  const copyToClipboard = (text: string) => {
    Clipboard.setString(text);
    Alert.alert('Copiado', 'Anotação copiada para a área de transferência!');
  };

  return (
    <View className="flex-col gap-4">
      {/* ... (anteriormente Tasks) ... */}
      {/* --- TASKS --- */}
      <View className="bg-inverse-surface rounded-3xl p-6 shadow-xl overflow-hidden">
        <View className="flex-row justify-between items-center mb-6">
          <View>
            <Text className="text-lg font-bold text-white">Tarefas</Text>
            <Text className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Conjuntos Ativos</Text>
          </View>
          <TouchableOpacity 
            className="w-10 h-10 rounded-full bg-white/10 items-center justify-center"
            onPress={() => setIsCreatingTaskSet(true)}
          >
            <Ionicons name="add" size={24} color="#6bd8cb" />
          </TouchableOpacity>
        </View>

        {isCreatingTaskSet && (
            <View className="bg-white/10 rounded-2xl p-4 mb-4 border border-white/20">
                <TextInput 
                    className="text-white font-bold p-0 text-base"
                    placeholder="Título do conjunto..."
                    placeholderTextColor="rgba(255,255,255,0.3)"
                    value={taskSetTitle}
                    onChangeText={setTaskSetTitle}
                    autoFocus
                />
                <View className="flex-row justify-end gap-2 mt-4 pt-3 border-t border-white/10">
                    <TouchableOpacity onPress={() => setIsCreatingTaskSet(false)}>
                        <Text className="text-white/50 font-bold px-3 py-1">Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        className="bg-primary px-4 py-1 rounded-full"
                        style={{ backgroundColor: '#6bd8cb' }}
                        onPress={handleCreateTaskList}
                    >
                        <Text className="text-gray-900 font-bold">Criar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        )}

        <View className="gap-3">
          {taskLists.length === 0 ? (
            <Text className="text-white/30 text-xs italic">Nenhum conjunto de tarefas</Text>
          ) : (
            taskLists.map((list) => (
              <View key={list.id} className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                <TouchableOpacity 
                  className="p-4 flex-row justify-between items-center"
                  onPress={() => toggleTaskExpand(list.id)}
                  onLongPress={() => {
                    Alert.alert('Excluir Conjunto', `Deseja excluir "${list.title}"?`, [
                        { text: 'Não', style: 'cancel' },
                        { text: 'Sim', style: 'destructive', onPress: () => deleteTaskList(list.id) }
                    ]);
                  }}
                >
                  <View className="flex-1">
                    <Text className="text-white font-bold">{list.title}</Text>
                    <Text className="text-white/40 text-[10px]">
                      {list.items.filter(i => i.completed === 1).length}/{list.items.length} concluídas
                    </Text>
                  </View>
                  <Ionicons 
                    name={expandedTask === list.id ? "chevron-up" : "chevron-down"} 
                    size={20} 
                    color="rgba(255,255,255,0.3)" 
                  />
                </TouchableOpacity>

                {expandedTask === list.id && (
                  <View className="px-4 pb-4 bg-white/[0.02] border-t border-white/[0.05]">
                    <View className="mt-2 gap-2">
                        {list.items.map(item => (
                            <TouchableOpacity 
                                key={item.id}
                                className="flex-row items-center gap-3 py-1"
                                onPress={() => toggleTaskItem(item.id)}
                                onLongPress={() => {
                                    Alert.alert('Excluir Tarefa', 'Deseja excluir?', [
                                        { text: 'Não' },
                                        { text: 'Sim', style: 'destructive', onPress: () => deleteTaskItem(item.id) }
                                    ]);
                                }}
                            >
                                <View style={{
                                    width: 18, height: 18, borderRadius: 4, borderWidth: 1,
                                    borderColor: item.completed === 1 ? '#006a61' : 'rgba(255,255,255,0.2)',
                                    backgroundColor: item.completed === 1 ? '#006a61' : 'transparent',
                                    alignItems: 'center', justifyContent: 'center'
                                }}>
                                    {item.completed === 1 && <Ionicons name="checkmark" size={12} color="#FFF" />}
                                </View>
                                <Text className={`text-sm ${item.completed === 1 ? 'text-white/30 line-through' : 'text-white/80'}`}>
                                    {item.text}
                                </Text>
                            </TouchableOpacity>
                        ))}
                        {addingToSetId === list.id ? (
                            <View className="mt-3 bg-white/5 p-3 rounded-xl border border-white/10">
                                <TextInput 
                                    className="text-white text-sm p-0 mb-3"
                                    placeholder="Nova tarefa..."
                                    placeholderTextColor="rgba(255,255,255,0.3)"
                                    value={newTaskText}
                                    onChangeText={setNewTaskText}
                                    autoFocus
                                />
                                <View className="flex-row justify-end gap-2">
                                    <TouchableOpacity onPress={() => setAddingToSetId(null)}>
                                        <Text className="text-white/40 text-xs font-bold px-2 py-1">X</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity 
                                        className="bg-[#6bd8cb] px-3 py-1 rounded-full"
                                        onPress={() => handleAddTaskToRecent(list.id)}
                                    >
                                        <Text className="text-gray-900 text-xs font-bold">Add</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ) : (
                            <TouchableOpacity 
                                className="flex-row items-center gap-2 mt-2" 
                                onPress={() => setAddingToSetId(list.id)}
                            >
                                <Ionicons name="add-circle-outline" size={18} color="#6bd8cb" />
                                <Text className="text-xs font-bold" style={{ color: '#6bd8cb' }}>Nova Subtarefa</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                  </View>
                )}
              </View>
            ))
          )}
        </View>
      </View>

      {/* --- NOTES --- */}
      <View className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100 overflow-hidden">
        <View className="flex-row justify-between items-center mb-6">
          <View>
            <Text className="text-lg font-bold text-gray-900">Anotações</Text>
            <Text className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Mural Rápido</Text>
          </View>
          <TouchableOpacity 
            className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center border border-gray-100"
            onPress={handleCreateNote}
          >
            <Ionicons name="document-text-outline" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {editingNoteId !== null ? (
            <View className="bg-gray-50 rounded-2xl p-4 border border-gray-200">
                <TextInput 
                    className="text-gray-900 font-bold mb-2 p-0 text-base"
                    placeholder="Título da anotação..."
                    value={noteTitle}
                    onChangeText={setNoteTitle}
                    placeholderTextColor="rgba(0,0,0,0.2)"
                />
                <TextInput 
                    className="text-gray-700 text-sm leading-relaxed p-0 min-h-[100px]"
                    placeholder="Escreva algo..."
                    multiline
                    value={noteContent}
                    onChangeText={setNoteContent}
                    placeholderTextColor="rgba(0,0,0,0.2)"
                />
                <View className="flex-row justify-end gap-2 mt-4 border-t border-black/5 pt-3">
                    <TouchableOpacity onPress={() => setEditingNoteId(null)}>
                        <Text className="text-gray-400 font-bold px-3 py-1">Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={{ backgroundColor: colors.primary }}
                        className="px-4 py-1 rounded-full shadow-sm"
                        onPress={handleSaveNote}
                    >
                        <Text className="text-white font-bold">Salvar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        ) : (
            <View className="gap-3">
                {notes.length === 0 ? (
                    <Text className="text-gray-300 text-xs italic">Nenhuma anotação criada</Text>
                ) : (
                    notes.map((note) => (
                        <View key={note.id} className="bg-gray-50 border border-gray-100 rounded-2xl overflow-hidden">
                            <TouchableOpacity 
                                className="p-4"
                                onPress={() => toggleNoteExpand(note.id)}
                            >
                                <View className="flex-row justify-between items-center">
                                    <View className="flex-1 mr-2">
                                        <Text className="font-bold text-slate-900" numberOfLines={1}>{note.title}</Text>
                                        <Text className="text-[10px] text-slate-500 font-medium">Editada {new Date(note.updatedAt).toLocaleDateString()}</Text>
                                    </View>
                                    <Ionicons name="create-outline" size={16} color={colors.primary} onPress={() => startEditNote(note)} />
                                </View>

                                {expandedNote === note.id && (
                                    <View className="mt-3 border-t border-slate-200 pt-3 flex-col gap-3">
                                        <Text className="text-sm text-slate-700 leading-relaxed italic">
                                            {note.content || 'Nenhum conteúdo...'}
                                        </Text>
                                        <View className="flex-row justify-end items-center gap-4">
                                             <TouchableOpacity 
                                                className="flex-row items-center gap-1 bg-slate-100 px-3 py-1.5 rounded-lg"
                                                onPress={() => copyToClipboard(note.content)}
                                            >
                                                <Ionicons name="copy-outline" size={14} color={colors.textSecondary} />
                                                <Text className="text-[10px] font-bold text-slate-500 uppercase">Copiar</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity 
                                                className="flex-row items-center gap-1 bg-red-50 px-3 py-1.5 rounded-lg"
                                                onPress={() => {
                                                    Alert.alert('Excluir', `Deseja excluir "${note.title}"?`, [
                                                        { text: 'Não', style: 'cancel' },
                                                        { text: 'Sim', style: 'destructive', onPress: () => deleteNote(note.id) }
                                                    ]);
                                                }}
                                            >
                                                <Ionicons name="trash-outline" size={14} color="#ef4444" />
                                                <Text className="text-[10px] font-bold text-red-500 uppercase">Excluir</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                )}
                            </TouchableOpacity>
                        </View>
                    ))
                )}
            </View>
        )}
      </View>
    </View>
  );
}
