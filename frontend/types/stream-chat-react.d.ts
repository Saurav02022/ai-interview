// Stub declarations for stream-chat-react (not yet installed as a package)
// Remove this file once `npm install stream-chat-react` is run and the package ships its own types.
declare module "stream-chat-react" {
  import type React from "react";

  export interface ChatProps {
    client: unknown;
    theme?: string;
    children?: React.ReactNode;
  }
  export const Chat: React.FC<ChatProps>;

  export interface ChannelProps {
    channel: unknown;
    children?: React.ReactNode;
  }
  export const Channel: React.FC<ChannelProps>;

  export const MessageList: React.FC;
  export const MessageInput: React.FC<{ focus?: boolean }>;
  export const Window: React.FC<{ children?: React.ReactNode }>;

  export interface UseCreateChatClientParams {
    apiKey: string;
    tokenOrProvider: string;
    userData: { id: string; name?: string; image?: string };
  }
  export interface StreamChannel {
    watch(): Promise<void>;
    stopWatching(): Promise<void>;
  }
  export interface StreamChatClient {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    channel(type: string, id: string, data?: Record<string, any>): StreamChannel;
  }
  export function useCreateChatClient(params: UseCreateChatClientParams): StreamChatClient | null;
}

declare module "stream-chat-react/dist/css/v2/index.css" {}
