import { caregiverngApi } from "../caregiverng.api";
import type { Conversation, ChatMessage } from "@/store/slices/chat.slice";

interface InitiateChatUploadDto {
  conversationId: string;
  mimeType: string;
  fileSize: number;
  filename: string;
}

interface InitiateChatUploadResponse {
  uploadUrl: string;
  fileUrl: string;
}

export const chatEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    getConversations: build.query<Conversation[], void>({
      query: () => "/chat/conversations",
      providesTags: ["Chat"],
    }),
    getMessages: build.query<ChatMessage[], string>({
      query: (conversationId) => `/chat/${conversationId}/messages`,
      providesTags: (_result, _error, conversationId) => [
        { type: "Chat", id: conversationId },
      ],
    }),
    initiateChatUpload: build.mutation<
      InitiateChatUploadResponse,
      InitiateChatUploadDto
    >({
      query: (body) => ({ url: "/chat/upload", method: "POST", body }),
    }),
  }),
});

export const {
  useGetConversationsQuery,
  useGetMessagesQuery,
  useInitiateChatUploadMutation,
} = chatEndpoints;
