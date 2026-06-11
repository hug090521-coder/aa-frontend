import AxiosBase from './axios/AxiosBase'
import type { AxiosResponse } from 'axios'

// Types for Chat Service
export interface Friend {
  id: string
  name: string
  avatar: string
  isOnline: boolean
  lastSeen?: Date
  status?: 'online' | 'offline'
  unreadCount?: number
}

export interface Presence {
  event: 'presence',
  data: {
    status: 'online' | 'offline'
    userId: string
  }
}

export interface Message {
  id: string
  text: string
  sender: 'user' | 'friend' // Changed from 'support' to 'friend' for 1-on-1 clarity
  timestamp: Date
  avatar?: string
  senderId: string
  receiverId: string
  conversationId: string // 1-on-1 conversation ID
  messageType?: 'text' | 'image' | 'file' | 'system-notification'
  readStatus?: boolean
}

// Renamed from ChatRoom to Conversation for 1-on-1 clarity
export interface Conversation {
  id: string
  participantIds: [string, string] // Always exactly 2 participants for 1-on-1
  friend: Friend // The other person in the conversation
  lastMessage?: Message
  unreadCount?: number
  createdAt: Date
  updatedAt: Date
}

export interface ChatServiceResponse<T> {
  data: T
  message?: string
  status: number
}

class ChatService {
  private static instance: ChatService
  private baseEndpoint = '/api/chat'

  private constructor() {}

  public static getInstance(): ChatService {
    if (!ChatService.instance) {
      ChatService.instance = new ChatService()
    }
    return ChatService.instance
  }

  /**
   * Get friends list by userId
   * @returns Promise with friends list
   */
  async getFriendsList(): Promise<Friend[]> {
    try {
      const response: AxiosResponse<ChatServiceResponse<Friend[]>> = await AxiosBase.get(
        `${this.baseEndpoint}/friends`
      )
      console.log(response.data);
      return response.data.data
    } catch (error) {
      console.error('Error fetching friends list:', error)
      throw error
    }
  }

  /**
   * Get or create a 1-on-1 conversation with a friend
   * @param friendId - The friend's ID
   * @returns Promise with conversation info
   */
  async getOrCreateConversation(friendId: string): Promise<Conversation> {
    try {
      const response: AxiosResponse<ChatServiceResponse<Conversation>> = await AxiosBase.post(
        `${this.baseEndpoint}/conversations`,
        { friendId }
      )
      return response.data.data
    } catch (error) {
      console.error('Error getting/creating conversation:', error)
      throw error
    }
  }

  /**
   * Get all 1-on-1 conversations for the current user
   * @returns Promise with conversations list
   */
  async getConversations(): Promise<Conversation[]> {
    try {
      const response: AxiosResponse<ChatServiceResponse<Conversation[]>> = await AxiosBase.get(
        `${this.baseEndpoint}/conversations`
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching conversations:', error)
      throw error
    }
  }
  /**
   * Get online friends only
   * @returns Promise with online friends list
   */
  async getOnlineFriends(): Promise<Friend[]> {
    try {
      const response: AxiosResponse<ChatServiceResponse<Friend[]>> = await AxiosBase.get(
        `${this.baseEndpoint}/friends/online`
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching online friends:', error)
      throw error
    }
  }

  /**
   * Add a new friend for 1-on-1 chat
   * @param friendId - The friend's user ID to add
   * @returns Promise with the added friend info
   */
  async addFriend(friendId: string): Promise<Friend> {
    try {
      const response: AxiosResponse<ChatServiceResponse<Friend>> = await AxiosBase.post(
        `${this.baseEndpoint}/friends`,
        { friendId }
      )
      return response.data.data
    } catch (error) {
      console.error('Error adding friend:', error)
      throw error
    }
  }

  /**
   * Remove a friend (and delete 1-on-1 conversation)
   * @param friendId - The friend's user ID to remove
   * @returns Promise with success status
   */
  async removeFriend(friendId: string): Promise<boolean> {
    try {
      await AxiosBase.delete(`${this.baseEndpoint}/friends/${friendId}`)
      return true
    } catch (error) {
      console.error('Error removing friend:', error)
      throw error
    }
  }

  /**
   * Get messages for a 1-on-1 conversation with pagination
   * Page 1 = newest messages, Page 2 = older messages, etc.
   * @param conversationId - The conversation ID
   * @param page - Page number (default: 1, where 1 = newest messages)
   * @param limit - Items per page (default: 50)
   * @returns Promise with messages list (newest first for page 1, older messages for higher pages)
   */
  async getConversationMessages(
    conversationId: string, 
    page: number = 1, 
    limit: number = 50
  ): Promise<{
    messages: Message[]
    totalCount: number
    currentPage: number
    totalPages: number
    hasMoreMessages: boolean
  }> {
    try {
      const response: AxiosResponse<ChatServiceResponse<{
        messages: Message[]
        totalCount: number
        currentPage: number
        totalPages: number
        hasMoreMessages: boolean
      }>> = await AxiosBase.get(
        `${this.baseEndpoint}/conversations/${conversationId}/messages`,
        {
          params: { page, limit }
        }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching conversation messages:', error)
      throw error
    }
  }

  /**
   * Send a message in a 1-on-1 conversation
   * @param conversationId - The conversation ID
   * @param message - Message content
   * @param receiverId - The friend's ID who will receive the message
   * @returns Promise with sent message info
   */
  async sendMessageToFriend(
    conversationId: string, 
    message: string, 
    receiverId: string,
    messageType: 'text' | 'image' | 'file' = 'text'
  ): Promise<Message> {
    try {
      const response: AxiosResponse<ChatServiceResponse<Message>> = await AxiosBase.post(
        `${this.baseEndpoint}/conversations/${conversationId}/messages`,
        {
          text: message,
          receiverId,
          messageType,
          timestamp: new Date()
        }
      )
      return response.data.data
    } catch (error) {
      console.error('Error sending message to friend:', error)
      throw error
    }
  }

  async triggerMessageSystem(
    message: string, 
    receiverId: string,
  ): Promise<Message> {
    try {
      const response: AxiosResponse<ChatServiceResponse<Message>> = await AxiosBase.post(
        `${this.baseEndpoint}/conversations/message-system`,
        {
          message,
          receiverId
        }
      )
      return response.data.data
    } catch (error) {
      console.error('Error sending system message:', error)
      throw error
    }
  }


  /**
   * Mark messages as read in a 1-on-1 conversation
   * @param conversationId - The conversation ID
   * @param messageIds - Array of message IDs to mark as read
   * @returns Promise with success status
   */
  async markConversationMessagesAsRead(
    conversationId: string,
    messageIds: string[]
  ): Promise<boolean> {
    try {
      await AxiosBase.put(
        `${this.baseEndpoint}/conversations/${conversationId}/read`,
        {
          messageIds
        }
      )
      return true
    } catch (error) {
      console.error('Error marking conversation messages as read:', error)
      throw error
    }
  }
}

// Export singleton instance
export default ChatService.getInstance()
