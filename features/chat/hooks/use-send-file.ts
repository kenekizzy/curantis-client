"use client";

import { useCallback } from "react";
import { useSocket } from "@/providers/socket-provider";
import { useInitiateChatUploadMutation } from "@/store/api/endpoints/chat.endpoints";

export function useSendFile(conversationId: string) {
  const socket = useSocket();
  const [initiateChatUpload] = useInitiateChatUploadMutation();

  return useCallback(
    async (file: File) => {
      const { uploadUrl, fileUrl } = await initiateChatUpload({
        conversationId,
        mimeType: file.type,
        fileSize: file.size,
        filename: file.name,
      }).unwrap();

      await fetch(uploadUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });

      socket?.emit("chat:send", {
        conversationId,
        fileUrl,
        fileType: file.type,
        fileName: file.name,
      });
    },
    [socket, conversationId, initiateChatUpload],
  );
}
