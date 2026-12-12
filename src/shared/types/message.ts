// Типы для Private Messages API

export type ChatButton =
  | { type: 'url'; caption: string; url: string }
  | { type: 'reply'; caption: string; reply: string };

export interface User {
  id: number;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt?: string;
}

export interface PrivateMessage {
  id: string;
  senderId: number;
  receiverId: number;
  message: string;
  imageUrl?: string;
  audioUrl?: string;
  /** Set for service notices (call ended, eSIM ready, ...) — rendered as a
   * centered system pill instead of a normal chat bubble, Telegram-style.
   * 'bot' is the one exception: the tour-selection bot's own messages also
   * set this (so the backend/admin panel can tell them apart) but they
   * render as a normal support bubble, not a centered pill — see ChatScreen. */
  noticeType?: string | null;
  /** Buttons under a plain-text bot message (PROMPT_twaio_app_bot.md). */
  buttons?: ChatButton[];
  /** A bot message rendered as an image+title+subtitle card instead of plain text. */
  card?: { title: string; subtitle: string; imageUrl: string; buttons?: ChatButton[] };
  isRead: boolean;
  createdAt: string;
  sender: User;
  receiver: User;
}

export interface Conversation {
  user: User;
  lastMessage: PrivateMessage | null;
  unreadCount: number;
}

export interface SendMessageDto {
  receiverId: number;
  message: string;
  imageUrl?: string;
  audioUrl?: string;
}

export interface MarkAsReadDto {
  partnerId: number;
}

export interface TypingDto {
  receiverId: number;
  isTyping: boolean;
}

export interface UnreadCountResponse {
  count: number;
}

// WebSocket события
export interface SocketTypingEvent {
  userId: number;
  email: string;
  isTyping: boolean;
}

export interface SocketReadEvent {
  userId: number;
  partnerId: number;
}

export interface SocketNotificationEvent {
  message: string;
  timestamp: string;
}
