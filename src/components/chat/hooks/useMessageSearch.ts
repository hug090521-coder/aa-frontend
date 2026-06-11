import { useState, useCallback, useRef, useEffect } from 'react';
import type { Message } from '@/services/ChatService';

interface UseMessageSearchProps {
  messages: Message[];
}

interface UseMessageSearchReturn {
  isSearchOpen: boolean;
  searchQuery: string;
  searchResults: number[];
  currentSearchIndex: number;
  searchRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  handleSearchToggle: () => void;
  setSearchQuery: (query: string) => void;
  performSearch: (query: string) => void;
  goToNextResult: () => void;
  goToPreviousResult: () => void;
  scrollToMessage: (messageIndex: number) => void;
  handleSearchKeyPress: (e: React.KeyboardEvent) => void;
}

export const useMessageSearch = ({ messages }: UseMessageSearchProps): UseMessageSearchReturn => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<number[]>([]);
  const [currentSearchIndex, setCurrentSearchIndex] = useState(-1);
  const searchRefs = useRef<(HTMLDivElement | null)[]>([]);

  const handleSearchToggle = useCallback(() => {
    setIsSearchOpen(!isSearchOpen);
    if (!isSearchOpen) {
      setSearchQuery('');
      setSearchResults([]);
      setCurrentSearchIndex(-1);
    }
  }, [isSearchOpen]);

  const scrollToMessage = useCallback((messageIndex: number) => {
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
  }, []);

  const performSearch = useCallback((query: string) => {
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
  }, [messages, scrollToMessage]);

  const goToNextResult = useCallback(() => {
    if (searchResults.length === 0) return;
    const nextIndex = (currentSearchIndex + 1) % searchResults.length;
    setCurrentSearchIndex(nextIndex);
    scrollToMessage(searchResults[nextIndex]);
  }, [searchResults, currentSearchIndex, scrollToMessage]);

  const goToPreviousResult = useCallback(() => {
    if (searchResults.length === 0) return;
    const prevIndex = currentSearchIndex === 0 ? searchResults.length - 1 : currentSearchIndex - 1;
    setCurrentSearchIndex(prevIndex);
    scrollToMessage(searchResults[prevIndex]);
  }, [searchResults, currentSearchIndex, scrollToMessage]);

  const handleSearchKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (e.shiftKey) {
        goToPreviousResult();
      } else {
        goToNextResult();
      }
    } else if (e.key === 'Escape') {
      handleSearchToggle();
    }
  }, [goToPreviousResult, goToNextResult, handleSearchToggle]);

  // Update search results when messages change
  useEffect(() => {
    if (searchQuery.trim()) {
      performSearch(searchQuery);
    }
  }, [messages, searchQuery, performSearch]);

  return {
    isSearchOpen,
    searchQuery,
    searchResults,
    currentSearchIndex,
    searchRefs,
    handleSearchToggle,
    setSearchQuery,
    performSearch,
    goToNextResult,
    goToPreviousResult,
    scrollToMessage,
    handleSearchKeyPress
  };
};
