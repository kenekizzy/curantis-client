import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  text: string | null;
  fileUrl: string | null;
  fileType: string | null;
  createdAt: string;
  status?: "sending" | "sent";
}

export interface Conversation {
  id: string;
  workerName: string;
  lastMessagePreview: string;
  unreadCount: number;
}

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Record<string, ChatMessage[]>;
  typing: Record<string, Record<string, boolean>>;
  presence: Record<string, "online" | "offline" | "away">;
}

const initialState: ChatState = {
  conversations: [],
  activeConversationId: null,
  messages: {},
  typing: {},
  presence: {},
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setConversations: (state, action: PayloadAction<Conversation[]>) => {
      state.conversations = action.payload;
    },
    setActiveConversation: (state, action: PayloadAction<string | null>) => {
      state.activeConversationId = action.payload;
    },
    setMessages: (
      state,
      action: PayloadAction<{ conversationId: string; messages: ChatMessage[] }>,
    ) => {
      state.messages[action.payload.conversationId] = action.payload.messages;
    },
    messageReceived: (state, action: PayloadAction<ChatMessage>) => {
      const { conversationId } = action.payload;
      if (!state.messages[conversationId]) state.messages[conversationId] = [];
      state.messages[conversationId].push(action.payload);
      if (state.activeConversationId !== conversationId) {
        const conv = state.conversations.find((c) => c.id === conversationId);
        if (conv) conv.unreadCount += 1;
      }
    },
    messageSentOptimistic: (state, action: PayloadAction<ChatMessage>) => {
      const { conversationId } = action.payload;
      if (!state.messages[conversationId]) state.messages[conversationId] = [];
      state.messages[conversationId].push({ ...action.payload, status: "sending" });
    },
    messageAcked: (
      state,
      action: PayloadAction<{ tempId: string; confirmed: ChatMessage }>,
    ) => {
      for (const msgs of Object.values(state.messages)) {
        const idx = msgs.findIndex((m) => m.id === action.payload.tempId);
        if (idx !== -1) {
          msgs[idx] = { ...action.payload.confirmed, status: "sent" };
          break;
        }
      }
    },
    typingStarted: (
      state,
      action: PayloadAction<{ conversationId: string; userId: string }>,
    ) => {
      const { conversationId, userId } = action.payload;
      if (!state.typing[conversationId]) state.typing[conversationId] = {};
      state.typing[conversationId][userId] = true;
    },
    typingStopped: (
      state,
      action: PayloadAction<{ conversationId: string; userId: string }>,
    ) => {
      const { conversationId, userId } = action.payload;
      if (state.typing[conversationId]) state.typing[conversationId][userId] = false;
    },
    presenceUpdated: (
      state,
      action: PayloadAction<{ userId: string; status: "online" | "offline" | "away" }>,
    ) => {
      state.presence[action.payload.userId] = action.payload.status;
    },
  },
});

export const {
  setConversations,
  setActiveConversation,
  setMessages,
  messageReceived,
  messageSentOptimistic,
  messageAcked,
  typingStarted,
  typingStopped,
  presenceUpdated,
} = chatSlice.actions;
export const chatReducer = chatSlice.reducer;

export const selectConversations = (state: { chat: ChatState }) =>
  state.chat.conversations;
export const selectMessages =
  (conversationId: string) => (state: { chat: ChatState }) =>
    state.chat.messages[conversationId] ?? [];
export const selectTyping =
  (conversationId: string) => (state: { chat: ChatState }) =>
    state.chat.typing[conversationId] ?? {};
