import create from 'zustand';

export const useAuthStore = create((set) => ({
  user: null,
  sessionToken: null,
  isLoading: false,
  error: null,

  setUser: (user, sessionToken) => set({ user, sessionToken }),
  clearUser: () => set({ user: null, sessionToken: null }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));

export const useChatStore = create((set, get) => ({
  currentConversation: null,
  conversations: [],
  messages: [],
  isLoadingMessages: false,
  messageSendError: null,

  setCurrentConversation: (conversation) => set({ currentConversation: conversation }),
  setConversations: (conversations) => set({ conversations }),
  addConversation: (conversation) =>
    set((state) => ({
      conversations: [...state.conversations, conversation],
    })),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),
  clearMessages: () => set({ messages: [] }),
  setLoadingMessages: (isLoadingMessages) => set({ isLoadingMessages }),
  setMessageSendError: (messageSendError) => set({ messageSendError }),
  clearMessageSendError: () => set({ messageSendError: null }),
}));
