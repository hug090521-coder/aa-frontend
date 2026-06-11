import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, MessageCircle, Search, ChevronDown } from 'lucide-react';
import { Button } from '@/components/chat/ui/button';
import { Input } from '@/components/chat/ui/input';
import { ScrollArea } from '@/components/chat/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/chat/ui/avatar';
import useTranslation from '@/utils/hooks/useTranslation';
import { useChatContext } from '@/contexts/ChatContext';
import type { Message, Friend } from '@/services/ChatService';
import { useCurrentUser } from '@/entities/User/service/userService';
import { getAvatarFallback, AVATAR_FALLBACK_CLASSES } from '@/utils/avatar';
import { formatDatetimeAndHour } from '@/lib/utils';
import { useChatUI } from '@/contexts/ChatUIContext';
import { chatSocketService } from '@/services/ChatSocketService';
import logoImage from '@/assets/images/logo-dark-streamline.png';
import { linkifyText } from '@/helpers/linkify';

interface ChatWidgetProps {
  isOpen: boolean;
  onClose: () => void;
  useGraphQL?: boolean; // Option to use GraphQL instead of REST
}

const ChatWidgetWithService: React.FC<ChatWidgetProps> = ({ 
  isOpen, 
  onClose, 
  useGraphQL = false 
}) => {
  const { t } = useTranslation();
  const { setTotalUnreadCount, setHasNewMessages, initialFriendId, clearInitialFriendId } = useChatUI(); // Add ChatUI context
  
  // Use shared chat context
  const {
    friends,
    currentConversation,
    messages,
    loading, // For friends loading
    conversationLoading, // For conversation loading
    loadingMoreMessages, // For loading more messages
    error,
    hasMoreMessages,
    startConversationWithFriend,
    sendMessageToFriend,
    triggerMessageSystem,
    loadMoreMessages,
    receiveMessage,
    clearError,
    clearMessages,
    fetchFriends,
    updateFriendUnreadCount,
    clearFriendUnreadCount,
    resetFriendsFetched,
    setCurrentConversation
  } = useChatContext();

  const { data: currentUser } = useCurrentUser();
  // Local state for UI
  const [newMessage, setNewMessage] = useState('');
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<number[]>([]);
  const [currentSearchIndex, setCurrentSearchIndex] = useState(-1);
    
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const conversationRef = useRef(currentConversation);
  const [isScrolling, setIsScrolling] = useState(false);
  const [shouldScrollToBottom, setShouldScrollToBottom] = useState(false);
  const loadMoreInProgressRef = useRef(false); // Prevent multiple concurrent loads
  const lastLoadTimeRef = useRef(0); // Throttle load more requests
  const searchRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrollHeightBeforeLoadRef = useRef(0); // Store scroll height before loading more messages
  const scrollTopBeforeLoadRef = useRef(0); // Store scroll position before loading more messages
  const [hasFetchedFriends, setHasFetchedFriends] = useState(false); // Track if friends have been fetched
  const [showScrollToBottom, setShowScrollToBottom] = useState(false); // Show scroll to bottom button
  const [hasNewMessagesLocal, setHasNewMessagesLocal] = useState(false); // Track if there are new unread messages locally
  const [currentUserStatus, setCurrentUserStatus] = useState<'online' | 'away' | 'busy' | 'offline'>('online'); // Track current user status
  const [wasOpen, setWasOpen] = useState(false); // Track previous widget open state

  // Update global unread count whenever friends list changes
  useEffect(() => {
    const totalUnread = friends.reduce((sum, friend) => sum + (friend.unreadCount || 0), 0);
    setTotalUnreadCount(totalUnread);
    setHasNewMessages(totalUnread > 0);
  }, [friends, setTotalUnreadCount, setHasNewMessages]);

  // Debug initialFriendId changes
  useEffect(() => {
    console.log("ChatWidget: initialFriendId changed to:", initialFriendId);
  }, [initialFriendId]);

  // Handle initialFriendId changes - prioritize selecting the target friend
  useEffect(() => {
    let isActive = true; // Prevent race condition
    
    if (initialFriendId && friends && friends.length > 0) {
      console.log("🎯 Handling initialFriendId change", { 
        initialFriendId, 
        currentSelectedFriend: selectedFriend?.id,
        friendsCount: friends.length 
      });
      
      const targetFriend = friends.find(f => f.id === initialFriendId);
      if (targetFriend && (!selectedFriend || selectedFriend.id !== targetFriend.id)) {
        console.log("👤 Selecting target friend from initialFriendId", { 
          targetFriendId: targetFriend.id,
          targetFriendName: targetFriend.name,
          previousFriend: selectedFriend?.id
        });
        
        // CRITICAL: Clear everything first and wait
        clearMessages(); // This now also resets currentLoadingFriendRef
        setCurrentConversation(null);
        
        // Use setTimeout to ensure clearMessages has completed
        setTimeout(() => {
          if (isActive) {
            // Set new friend
            setSelectedFriend(targetFriend);
            loadMoreInProgressRef.current = false;
            
            // Clear unread count for this specific friend
            clearFriendUnreadCount(targetFriend.id);
            
            // Start conversation after clearing
            startConversationWithFriend(targetFriend.id).then((conversation) => {
              if (isActive && conversation) { 
                console.log('✅ Successfully started conversation with target friend:', {
                  conversationId: conversation?.id,
                  friendId: targetFriend.id,
                  messagesCount: messages.length
                });
                clearInitialFriendId();
                setShouldScrollToBottom(true);
                
                // Add backup scroll trigger after a delay to ensure messages are rendered
                setTimeout(() => {
                  if (isActive) {
                    console.log('🔄 Backup scroll trigger for new conversation');
                    scrollToBottom(true);
                  }
                }, 800);
              } else {
                console.log('🚫 Effect cancelled or no conversation for:', targetFriend.id);
              }
            }).catch(error => {
              if (isActive) {
                console.error('❌ Failed to start conversation with target friend:', error);
                setShouldScrollToBottom(false);
              }
            });
          }
        }, 10); // Small delay to ensure state clearing
        
      } else if (!targetFriend) {
        console.log("⚠️ Target friend not found", { 
          initialFriendId,
          availableFriends: friends.map(f => ({ id: f.id, name: f.name }))
        });
        // Clear initialFriendId if friend not found to allow auto-selection
        clearInitialFriendId();
      } else {
        console.log("👍 Target friend already selected:", targetFriend?.name);
        clearInitialFriendId();
      }
    }
    
    return () => {
      isActive = false; // Cleanup
    };
  }, [initialFriendId, friends, selectedFriend, startConversationWithFriend, clearFriendUnreadCount, clearInitialFriendId]);

  // Check if user is near the bottom of the scroll area
  const isUserNearBottom = useCallback(() => {
    if (!scrollAreaRef.current) return true;
    const { scrollTop, scrollHeight, clientHeight } = scrollAreaRef.current;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
    
    // Update showScrollToBottom state based on position and new messages
    setShowScrollToBottom(!isNearBottom && hasNewMessagesLocal);
    
    return isNearBottom;
  }, [hasNewMessagesLocal]);

  const scrollToBottom = useCallback((force = false) => {
    console.log("scrollToBottom called", { 
      force, 
      conversationLoading, 
      loadingMoreMessages,
      messagesCount: messages.length,
      hasMessagesEndRef: !!messagesEndRef.current 
    });
    
    // Don't scroll if we're still loading MORE messages (pagination), but allow if loading conversation
    if (!force && loadingMoreMessages) {
      console.log("Skipping scroll - loading more messages");
      return;
    }

    const performScroll = () => {
      if (messagesEndRef.current) {
        console.log("Performing scroll to bottom");
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        setHasNewMessagesLocal(false); // Clear new messages flag
        setShowScrollToBottom(false); // Hide scroll button
      } else {
        console.log("messagesEndRef not available for scroll");
      }
    };

    if (force || conversationLoading) {
      // For forced scroll or when conversation is loading, use longer delay to ensure DOM is ready
      setTimeout(performScroll, 500);
    } else {
      // For normal scroll, shorter delay
      setTimeout(performScroll, 100);
    }
  }, [conversationLoading, loadingMoreMessages, messages.length]);

  // Fetch friends chỉ khi có currentUser và widget được mở và chưa fetch
  // Note: FloatingChat is now responsible for fetching friends initially
  useEffect(() => {
    if (isOpen && currentUser && !loading && !hasFetchedFriends && friends.length === 0) {
      console.log('Fetching friends list after user authentication (fallback)');
      setHasFetchedFriends(true); // Đánh dấu đã fetch để tránh gọi lại
      fetchFriends().catch(error => {
        console.error('Failed to fetch friends after authentication:', error);
        setHasFetchedFriends(false); // Reset nếu có lỗi để có thể retry
      });
    }
  }, [isOpen, currentUser, loading, hasFetchedFriends, friends.length, fetchFriends]); // Added dependencies

  // Reset hasFetchedFriends khi user thay đổi
  useEffect(() => {
    if (currentUser?.id) {
      setHasFetchedFriends(false);
      resetFriendsFetched(); // Reset cả trong useChat hook
    }
  }, [currentUser?.id, resetFriendsFetched]);

  useEffect(() => {
    conversationRef.current = currentConversation;
    console.log('conversationRef updated:', {
      newConversationId: currentConversation?.id,
      selectedFriendId: selectedFriend?.id,
      selectedFriendName: selectedFriend?.name
    });
    
    // When a new conversation is loaded, trigger scroll to bottom
    if (currentConversation) {
      console.log('New conversation detected, setting shouldScrollToBottom flag');
      setShouldScrollToBottom(true);
      
      // Also add a direct scroll trigger for immediate feedback
      setTimeout(() => {
        if (messages.length > 0) {
          console.log('Direct scroll trigger for new conversation');
          scrollToBottom(true);
        }
      }, 100);
    }
  }, [currentConversation, selectedFriend, messages.length, scrollToBottom]);

  // Handle shouldScrollToBottom flag changes
  useEffect(() => {
    if (shouldScrollToBottom && !conversationLoading && !loadingMoreMessages) {
      console.log('shouldScrollToBottom triggered - scrolling to bottom with delay');
      const timer = setTimeout(() => {
        scrollToBottom(true);
        setShouldScrollToBottom(false);
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [shouldScrollToBottom, conversationLoading, loadingMoreMessages, scrollToBottom]);

  // Restore scroll position after loading more messages
  useEffect(() => {
    if (!loadingMoreMessages && loadMoreInProgressRef.current && scrollAreaRef.current) {
      const scrollHeightAfter = scrollAreaRef.current.scrollHeight;
      const scrollHeightBefore = scrollHeightBeforeLoadRef.current;
      const scrollTopBefore = scrollTopBeforeLoadRef.current;
      
      if (scrollHeightBefore > 0 && scrollHeightAfter > scrollHeightBefore) {
        // Calculate the difference in scroll height (new content added)
        const heightDifference = scrollHeightAfter - scrollHeightBefore;
        
        // Restore scroll position by adding the height difference
        const newScrollTop = scrollTopBefore + heightDifference;
        
        console.log('Restoring scroll position after loading more messages:', {
          scrollHeightBefore,
          scrollHeightAfter,
          heightDifference,
          scrollTopBefore,
          newScrollTop
        });
        
        scrollAreaRef.current.scrollTop = newScrollTop;
        
        // Reset refs
        scrollHeightBeforeLoadRef.current = 0;
        scrollTopBeforeLoadRef.current = 0;
      }
    }
  }, [loadingMoreMessages]);

  // Additional scroll trigger when messages change (for conversation switching)
  useEffect(() => {
    if (messages && messages.length > 0 && currentConversation && !loadingMoreMessages) {
      console.log('Messages changed, checking if we should scroll to bottom:', {
        messagesLength: messages.length,
        shouldScroll: shouldScrollToBottom,
        conversationId: currentConversation.id
      });
      
      // Auto scroll to bottom when new conversation is loaded or when shouldScrollToBottom flag is set
      // BUT not when loading more messages (pagination)
      if (shouldScrollToBottom && !loadMoreInProgressRef.current) {
        console.log('Auto-scrolling to bottom due to shouldScrollToBottom flag');
        const timer = setTimeout(() => {
          scrollToBottom(true);
          setShouldScrollToBottom(false);
        }, 200); // Shorter delay for message-based scroll
        
        return () => clearTimeout(timer);
      }
    }
  }, [messages, currentConversation, shouldScrollToBottom, loadingMoreMessages, scrollToBottom]);

  // Auto-select first friend when friends list loads and no specific friend is requested
  useEffect(() => {
    if (friends && friends.length > 0 && !selectedFriend && !initialFriendId) {
      console.log("Auto-selecting first friend (no specific friend requested)", { 
        friendsCount: friends.length
      });
      
      const firstFriend = friends[0];
      console.log("Selecting first friend", { 
        selectedFriendId: firstFriend.id,
        selectedFriendName: firstFriend.name
      });
      
      setSelectedFriend(firstFriend);
      loadMoreInProgressRef.current = false; // Reset load more progress
      
      // ONLY clear unread count if chat is actually open, not just auto-selecting
      if (isOpen) {
        console.log('Chat is open, clearing unread count for auto-selected friend:', firstFriend.id);
        clearFriendUnreadCount(firstFriend.id);
      } else {
        console.log('Chat not open, keeping unread count for auto-selected friend:', firstFriend.id);
      }
      
      // Start conversation with the selected friend automatically
      startConversationWithFriend(firstFriend.id).then(() => {
        // Set flag for shouldScrollToBottom useEffect to handle
        setShouldScrollToBottom(true);
      }).catch(error => {
        console.error('Failed to auto-start conversation with first friend:', error);
        setShouldScrollToBottom(false); // Reset flag if conversation fails to load
      });
    }
  }, [friends, selectedFriend, initialFriendId, startConversationWithFriend, clearFriendUnreadCount, isOpen]); // Added isOpen to dependencies

  // Sync selectedFriend with friends list when friend data changes (especially online/offline status)
  useEffect(() => {
    if (selectedFriend && friends && friends.length > 0) {
      const updatedSelectedFriend = friends.find(friend => friend.id === selectedFriend.id);
      if (updatedSelectedFriend && 
          (updatedSelectedFriend.isOnline !== selectedFriend.isOnline || 
           updatedSelectedFriend.lastSeen !== selectedFriend.lastSeen)) {
        console.log('Updating selectedFriend online status:', {
          friendId: selectedFriend.id,
          previousStatus: selectedFriend.isOnline,
          newStatus: updatedSelectedFriend.isOnline
        });
        setSelectedFriend(updatedSelectedFriend);
      }
    }
  }, [friends, selectedFriend]);

  // Socket connection setup - now uses the shared socket service
  useEffect(() => {
    if (!isOpen) return;

    console.log('Setting up socket message handler for chat widget', {
      isOpen,
      currentConversation: conversationRef.current?.id
    });

    // Handle messages from socket when chat widget is open
    // ChatWidget only handles message display and scroll for current conversation
    // FloatingChat handles unread count management to avoid double counting
    const handleSocketMessage = (message: Message) => {
      const currentConv = conversationRef.current;
      
      console.log('Chat widget received socket message:', {
        messageId: message.id,
        conversationId: message.conversationId,
        currentConversationId: currentConv?.id,
        senderId: message.senderId,
        receiverId: message.receiverId,
        selectedFriendId: selectedFriend?.id,
        text: message.text
      });
      
      // CRITICAL: Only handle messages that belong to the current active conversation
      // AND verify that the message is for the currently selected friend
      // Multiple validation layers to prevent cross-conversation contamination
      if (currentConv && 
          message.conversationId === currentConv.id && 
          selectedFriend &&
          (message.senderId === selectedFriend.id || message.senderId === currentUser?.id)) {
        
        console.log('Adding message to current conversation - verified match');
        
        // Double-check: ensure message really belongs to selected friend's conversation
        // This is an extra safety check against race conditions
        if (message.conversationId === currentConv.id) {
          // Add message to conversation first
          receiveMessage(message);
          
          // Check if user is near bottom before scrolling
          const isNearBottom = isUserNearBottom();
          console.log('Message received - user near bottom:', isNearBottom);
          
          if (isNearBottom) {
            console.log('User near bottom, auto-scrolling to new message');
            // Use setTimeout to ensure message is rendered first
            setTimeout(() => {
              scrollToBottom();
            }, 100);
          } else {
            console.log('User not at bottom, showing new message indicator');
            setHasNewMessagesLocal(true);
          }
        } else {
          console.log('SAFETY CHECK FAILED: Message conversation ID changed during validation!', {
            messageConversationId: message.conversationId,
            currentConvId: currentConv.id
          });
        }
      } else {
        console.log('Message rejected - not for current conversation or friend:', {
          conversationMatch: currentConv ? message.conversationId === currentConv.id : false,
          friendMatch: selectedFriend ? (message.senderId === selectedFriend.id || message.senderId === currentUser?.id) : false,
          currentConvId: currentConv?.id,
          selectedFriendId: selectedFriend?.id,
          messageSenderId: message.senderId,
          messageConversationId: message.conversationId
        });
      }
      
      // Don't increment unread count for current active conversation - widget handles display only
    };

    // Subscribe to socket messages when widget is open
    const unsubscribe = chatSocketService.onMessage(handleSocketMessage);

    return () => {
      console.log('Unsubscribing from socket messages');
      unsubscribe();
    };
  }, [isOpen, receiveMessage, isUserNearBottom, currentUser?.id, selectedFriend?.id, scrollToBottom]) // Use selectedFriend?.id for better performance and to avoid stale closure

  // Reload conversation when widget opens to get any missed messages
  useEffect(() => {
    // Detect when widget transitions from closed to open
    if (isOpen && !wasOpen && selectedFriend) {
      console.log('Widget just opened - reloading conversation to get latest messages', {
        friendId: selectedFriend.id,
        selectedFriendName: selectedFriend.name,
        unreadCount: selectedFriend.unreadCount
      });
      
      // Clear unread count since user is now viewing the conversation
      clearFriendUnreadCount(selectedFriend.id);
      
      // Clear any local new message flags
      setHasNewMessagesLocal(false);
      setShowScrollToBottom(false);
      
      // Reload conversation to get any missed messages
      startConversationWithFriend(selectedFriend.id)
        .then(() => {
          console.log('Conversation reloaded successfully on widget open');
          setShouldScrollToBottom(true); // Scroll to bottom after reload
        })
        .catch(error => {
          console.error('Failed to reload conversation on widget open:', error);
        });
    }
    
    // Update the previous open state
    setWasOpen(isOpen);
  }, [isOpen, selectedFriend, startConversationWithFriend, clearFriendUnreadCount]);

  // Search functionality
  const handleSearchToggle = () => {
    setIsSearchOpen(!isSearchOpen);
    if (!isSearchOpen) {
      setSearchQuery('');
      setSearchResults([]);
      setCurrentSearchIndex(-1);
    }
  };

  const performSearch = (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setCurrentSearchIndex(-1);
      return;
    }

    const results: number[] = [];
    messages.forEach((message, index) => {
      if (message.text.toLowerCase().includes(query.toLowerCase())) {
        results.push(index);
      }
    });

    setSearchResults(results);
    setCurrentSearchIndex(results.length > 0 ? 0 : -1);
    
    // Scroll to first result
    if (results.length > 0) {
      scrollToMessage(results[0]);
    }
  };

  const scrollToMessage = (messageIndex: number) => {
    const messageElement = searchRefs.current[messageIndex];
    if (messageElement) {
      messageElement.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
      });
      // Highlight the message temporarily
      messageElement.style.backgroundColor = '#fef3c7';
      setTimeout(() => {
        messageElement.style.backgroundColor = '';
      }, 5000);
    }
  };

  const goToNextResult = () => {
    if (searchResults.length === 0) return;
    const nextIndex = (currentSearchIndex + 1) % searchResults.length;
    setCurrentSearchIndex(nextIndex);
    scrollToMessage(searchResults[nextIndex]);
  };

  const goToPreviousResult = () => {
    if (searchResults.length === 0) return;
    const prevIndex = currentSearchIndex === 0 ? searchResults.length - 1 : currentSearchIndex - 1;
    setCurrentSearchIndex(prevIndex);
    scrollToMessage(searchResults[prevIndex]);
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (e.shiftKey) {
        goToPreviousResult();
      } else {
        goToNextResult();
      }
    } else if (e.key === 'Escape') {
      handleSearchToggle();
    }
  };

  // Update search results when messages change
  useEffect(() => {
    if (searchQuery.trim()) {
      performSearch(searchQuery);
    }
  }, [messages, searchQuery]);

  // Track new messages and scroll position - but only when messages change from external sources
  // Don't override the manual scroll tracking or socket message handling
  useEffect(() => {
    if (messages.length > 0) {
      const isNearBottom = isUserNearBottom();
      console.log('Messages changed, checking scroll position:', { 
        messagesLength: messages.length, 
        isNearBottom,
        hasNewMessagesLocal 
      });
      
      // Only update hasNewMessagesLocal if user is at bottom (to clear it)
      // Don't set it to true here as it should be handled by socket message handler
      if (isNearBottom) {
        setHasNewMessagesLocal(false);
        setShowScrollToBottom(false);
      }
      // Don't set hasNewMessagesLocal to true here - let socket handler do that
    }
  }, [messages.length, isUserNearBottom]); // Only trigger on messages.length change, not the entire messages array

  useEffect(() => {
    // Auto-scroll to bottom in these cases:
    // 1. When conversation is loaded and shouldScrollToBottom is true
    // 2. When new messages arrive and user is near the bottom 
    // 3. When user is not manually scrolling
    // BUT NOT when loading more messages (pagination)
    if (shouldScrollToBottom && !loadMoreInProgressRef.current) {
      // Force scroll to bottom when conversation loads
      console.log('shouldScrollToBottom flag detected, scrolling to bottom');
      setTimeout(() => {
        scrollToBottom();
        setShouldScrollToBottom(false);
      }, 100);
    } else if (!isScrolling && !loadMoreInProgressRef.current && isUserNearBottom() && messages.length > 0) {
      // Only auto-scroll for new messages if user is near bottom and not loading more
      console.log('User near bottom and not scrolling, auto-scrolling for new messages');
      scrollToBottom();
    }
  }, [messages, isScrolling, isUserNearBottom, shouldScrollToBottom, scrollToBottom]);

  const handleScroll = useCallback((event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    const now = Date.now();

    // Check if user is near bottom and update scroll button visibility
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
    setShowScrollToBottom(!isNearBottom && hasNewMessagesLocal);
    
    if (isNearBottom) {
      setHasNewMessagesLocal(false); // Clear new messages flag when user scrolls to bottom
    }

    // Only trigger load more if:
    // 1. User scrolled to top
    // 2. Has more messages
    // 3. Not currently loading
    // 4. Not in the middle of selecting a friend (prevent auto-load during initial scroll)
    const shouldLoadMore = scrollTop <= 50 && 
                           hasMoreMessages && 
                           !loadingMoreMessages && 
                           !loadMoreInProgressRef.current &&
                           !conversationLoading && // Don't load more during conversation loading
                           !shouldScrollToBottom; // Don't load more when we're about to scroll to bottom

    if (shouldLoadMore) {
      // Throttle: prevent multiple loads within 1 second
      if (now - lastLoadTimeRef.current < 1000) {
        console.log('Load more throttled - too soon after last load');
        return;
      }
      
      lastLoadTimeRef.current = now;
      loadMoreInProgressRef.current = true;
      setIsScrolling(true);
      
      // Save current scroll position and height before loading more messages
      scrollHeightBeforeLoadRef.current = scrollHeight;
      scrollTopBeforeLoadRef.current = scrollTop;
      
      console.log('Triggering loadMoreMessages - user scrolled to top', {
        scrollHeightBefore: scrollHeight,
        scrollTopBefore: scrollTop
      });
      
      loadMoreMessages().then(() => {
        console.log('LoadMoreMessages completed successfully');
        
        setTimeout(() => {
          loadMoreInProgressRef.current = false;
          setIsScrolling(false);
        }, 200);
      }).catch((error) => {
        console.error('LoadMoreMessages failed:', error);
        loadMoreInProgressRef.current = false;
        setIsScrolling(false);
        // Reset refs on error
        scrollHeightBeforeLoadRef.current = 0;
        scrollTopBeforeLoadRef.current = 0;
      });
    }
    
    // Check if user is near the bottom
    if (isNearBottom && !loadingMoreMessages) {
      setIsScrolling(false);
    }
  }, [hasMoreMessages, loadingMoreMessages, loadMoreMessages, hasNewMessagesLocal, conversationLoading, shouldScrollToBottom]);

  const handleSendMessage = async () => {
    if (isSendingMessage || !newMessage.trim() || !selectedFriend || !currentConversation) return;

    try {
      setIsSendingMessage(true);
      // Send message using the conversation system
      const message = await sendMessageToFriend(newMessage);

      // Trigger khi SV vào hỗ trợ CM
      await triggerMessageSystem("SV supported", selectedFriend.id);

      setNewMessage('');
      scrollToBottom();
      // setShouldScrollToBottom(true); // Scroll to bottom after sending message
      // Also send via socket for real-time updates
      // if (socket) {
      //   socket.emit('message', {
      //     conversationId: currentConversation.id,
      //     text: newMessage,
      //     senderId: currentUser?.id, // Should be from auth context
      //     receiverId: selectedFriend.id
      //   });
      // }
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFriendSelect = async (friend: Friend) => {
    console.log('Selecting friend:', friend.name, friend.id);
    
    // Clear previous conversation state before switching
    console.log('Clearing previous conversation state');
    setHasNewMessagesLocal(false);
    setShowScrollToBottom(false);
    
    // Update refs immediately to prevent stale message handling
    conversationRef.current = null;
    
    // Clear messages immediately to prevent showing old messages from previous friend
    clearMessages();
    
    setSelectedFriend(friend);
    setShouldScrollToBottom(true); // Mark that we should scroll to bottom after loading
    loadMoreInProgressRef.current = false; // Reset load more progress when switching conversations
    
    // Clear unread count for selected friend
    clearFriendUnreadCount(friend.id);
    
    try {
      // Start conversation with the selected friend
      const conversation = await startConversationWithFriend(friend.id);
      console.log('New conversation loaded:', {
        conversationId: conversation?.id,
        friendId: friend.id,
        friendName: friend.name
      });
      
      // Update ref after conversation is loaded
      conversationRef.current = conversation;
      
      scrollToBottom(); // First time to scroll to Bottom
      console.log('Conversation started successfully');
    } catch (error) {
      console.error('Failed to start conversation with friend:', error);
      setShouldScrollToBottom(false); // Reset flag if conversation fails to load
    }
  };

  const handleStatusChange = (status: 'online' | 'away' | 'busy' | 'offline') => {
    setCurrentUserStatus(status);
    console.log('User status changed to:', status);
  };
  
  useEffect(() => {
    console.log('Pagination state changed:', {
      hasMoreMessages,
      loadingMoreMessages,
      conversationLoading,
      messagesCount: messages.length,
      selectedFriend: selectedFriend?.name,
      shouldScrollToBottom,
      messageIds: messages.map(m => m.id) // Log message IDs to detect duplicates
    });
    
    // Check for duplicate message IDs
    const messageIds = messages.map(m => m.id);
    const uniqueIds = new Set(messageIds);
    if (messageIds.length !== uniqueIds.size) {
      console.warn('Duplicate message IDs detected:', messageIds);
      const duplicates = messageIds.filter((id, index) => messageIds.indexOf(id) !== index);
      console.warn('Duplicate IDs:', duplicates);
    }
  }, [hasMoreMessages, loadingMoreMessages, conversationLoading, messages.length, selectedFriend?.name, shouldScrollToBottom, messages]);

  if (!isOpen) return null;
  console.log("messages: ", messages);
  return (
    <div className="fixed bottom-20 right-4 flex bg-white rounded-lg shadow-2xl border border-gray-200 z-50">
      {/* Error Display */}
      {error && (
        <div className="absolute top-0 left-0 right-0 bg-red-500 text-white p-2 text-sm rounded-t-lg">
          {error}
          <button 
            onClick={clearError}
            className="float-right text-white hover:text-gray-200"
          >
            ×
          </button>
        </div>
      )}

      {/* Friends Sidebar */}
      <div className="w-16 bg-gray-100 rounded-l-lg border-r border-gray-200 flex flex-col h-[75vh] min-h-[600px]">
        <div className="p-2 border-b border-gray-200">
          <div className="text-xs text-gray-600 text-center font-medium">
            {t('chat.teams')}
          </div>
        </div>
        
        <ScrollArea className="flex-1">
          {loading ? (
            <div className="p-2 text-center text-xs text-gray-500">
              {t('chat.loading')}
            </div>
          ) : !friends || friends.length === 0 ? (
            <div className="p-2 text-center text-xs text-gray-500">
              {t('chat.no_friends')}
            </div>
          ) : (
            <div className="p-2 space-y-3">
              {friends.map((friend) => (
                <div 
                  key={friend.id} 
                  className={`relative cursor-pointer hover:bg-gray-200 p-1 rounded ${
                    selectedFriend?.id === friend.id ? 'bg-blue-100' : ''
                  }`}
                  onClick={() => handleFriendSelect(friend)}
                >
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={friend.avatar} />
                    <AvatarFallback className={AVATAR_FALLBACK_CLASSES}>
                      {getAvatarFallback(friend.name)}
                    </AvatarFallback>
                  </Avatar>
                  
                  {/* Unread message badge - top right */}
                  {friend.unreadCount != null && friend.unreadCount > 0 && (
                    <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold z-10">
                      {friend.unreadCount > 99 ? '99+' : friend.unreadCount}
                    </div>
                  )}
                  
                  {/* Online status - bottom right */}
                  <div className="absolute bottom-0 right-0">
                    <div className={`w-3 h-3 rounded-full border-2 border-white ${
                      friend.isOnline ? 'bg-green-500' : 'bg-gray-400'
                    }`} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Main Chat Widget */}
      <div className="w-[20vw] min-w-80 h-[75vh] min-h-[600px] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b border-gray-200 bg-blue-600 text-white rounded-tr-lg">
          <div className="flex items-center gap-2">
            <MessageCircle size={20} />
            <span className="font-medium">
              {t('chat.live_chat')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-blue-700 text-white" onClick={onClose}>
              <X size={18} />
            </Button>
          </div>
        </div>

        {/* Guest Info Section */}
        <div className="relative flex items-center justify-between p-2 border-b border-gray-200 bg-gray-50">
          {/* Search Overlay */}
          {isSearchOpen && (
            <div className="absolute inset-0 bg-white border-b border-gray-200 z-10 flex items-center px-2 gap-2">
              <div className="flex-1 flex items-center gap-2">
                <Input
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    performSearch(e.target.value);
                  }}
                  onKeyDown={handleSearchKeyPress}
                  placeholder={t('chat.search_messages')}
                  className="h-8 text-sm"
                  autoFocus
                />
                {searchResults.length > 0 && (
                  <div className="flex items-center gap-1 text-xs text-gray-600">
                    <span>{currentSearchIndex + 1}/{searchResults.length}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={goToPreviousResult}
                      disabled={searchResults.length === 0}
                    >
                      ↑
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={goToNextResult}
                      disabled={searchResults.length === 0}
                    >
                      ↓
                    </Button>
                  </div>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 hover:bg-gray-200"
                onClick={handleSearchToggle}
              >
                <X size={16} className="text-gray-600" />
              </Button>
            </div>
          )}
          
          {/* Normal Guest Info */}
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src={selectedFriend?.avatar} />
              <AvatarFallback className={AVATAR_FALLBACK_CLASSES}>
                {selectedFriend ? getAvatarFallback(selectedFriend.name) : ''}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium text-gray-700">
              {selectedFriend ? selectedFriend.name : ''}
            </span>
            {selectedFriend && (
              <span className={`text-xs px-2 py-1 rounded-full ${
                selectedFriend.isOnline 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {selectedFriend.isOnline ? t('chat.online') : t('chat.offline')}
              </span>
            )}
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 w-8 p-0 hover:bg-gray-200"
            onClick={handleSearchToggle}
          >
            <Search size={18} className="text-gray-600" />
          </Button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-hidden">
          <div 
            className="h-full overflow-y-auto p-3 scroll-smooth scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
            onScroll={handleScroll}
            ref={scrollAreaRef}
            style={{
              scrollbarWidth: 'thin',
              scrollbarColor: '#cbd5e1 #f1f5f9'
            }}
          >
            <div className="space-y-4">
              {loadingMoreMessages && (
                <div className="text-center text-gray-500 text-sm py-2 border-b border-gray-200">
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-500"></div>
                    {t('chat.loading_previous_messages')}
                  </div>
                </div>
              )}
              {conversationLoading ? (
                <div className="text-center text-gray-500 text-sm">
                  {t('chat.loading_conversation')}
                </div>
              ) : !selectedFriend ? (
                <div className="text-center text-gray-500 text-sm py-8">
                  <div className="mb-4">
                    <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                      <MessageCircle size={32} className="text-gray-400" />
                    </div>
                    <p className="text-lg font-medium text-gray-600 mb-2">{t('chat.start_chat')}</p>
                    <p className="text-gray-500">{t('chat.select_friend_instruction')}</p>
                  </div>
                </div>
              ) : messages.length === 0 && selectedFriend && !loadingMoreMessages && (
                <div className="text-center text-gray-500 text-sm" dangerouslySetInnerHTML={{__html: t('chat.start_conversation', { name: selectedFriend.name })}}/>
              )}
              {!hasMoreMessages && messages.length > 0 && (
                <div className="text-center text-gray-400 text-xs py-2 border-b border-gray-200">
                  {t('chat.beginning_of_conversation')}
                </div>
              )}
              {!conversationLoading && messages.map((message, index) => (
                <div 
                  key={message.id} 
                  ref={(el) => { searchRefs.current[index] = el; }}
                  className={`flex items-start gap-3 ${message.sender === 'user' ? 'flex-row-reverse' : ''} transition-colors duration-500`}
                >
                  {
                    (message.messageType === "system-notification") ?
                      message.sender !== 'user' &&
                        <>
                          <Avatar className="h-8 w-8 flex-shrink-0">
                            <AvatarImage src={logoImage} />
                          </Avatar>
                          <div className={`flex-1`}>
                            <div className={`rounded-lg p-3 max-w-[75%] w-fit bg-gray-100 text-gray-800`}>
                              <p className="text-sm leading-relaxed break-words">{t("chat.system.svSupported")}</p>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                              {t("chat.system.title")} - {formatDatetimeAndHour(message.timestamp)}
                            </p>
                          </div>
                        </>
                    :
                      <>
                        <Avatar className="h-8 w-8 flex-shrink-0">
                          <AvatarImage src={message.avatar} />
                          <AvatarFallback className={AVATAR_FALLBACK_CLASSES}>
                            {message.sender === 'user' ? getAvatarFallback(`${currentUser?.firstName} ${currentUser?.lastName}`) : getAvatarFallback(selectedFriend?.name ?? 'N O')}
                          </AvatarFallback>
                        </Avatar>
                        <div className={`flex-1 ${message.sender === 'user' ? 'text-right' : ''}`}>
                          <div className={`rounded-lg p-3 max-w-[75%] w-fit ${
                            message.sender === 'user' 
                              ? 'bg-blue-500 text-white ml-auto' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            <p className="text-sm leading-relaxed break-words">{linkifyText(message.text)}</p>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {formatDatetimeAndHour(message.timestamp)}
                          </p>
                        </div>
                      </>
                  }
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>
        </div>

        {/* Scroll to bottom button */}
        {showScrollToBottom && (
          <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-20">
            <Button
              onClick={() => scrollToBottom()}
              size="sm"
              className="h-8 w-8 p-0 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg border border-gray-200"
              title="Scroll to bottom"
            >
              <ChevronDown size={16} />
            </Button>
          </div>
        )}

        {/* Input */}
        <div className="border-t border-gray-200 p-3">
          <div className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={selectedFriend ? t('chat.message_placeholder', { name: selectedFriend.name }) : t('chat.select_friend_placeholder')}
              className="flex-1"
              disabled={!selectedFriend}
            />
            <Button 
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || !selectedFriend || isSendingMessage}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {t("chat.send")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatWidgetWithService;
