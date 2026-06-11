import React from 'react';

// Regular expression to match URLs - supports http://, https://, and www. prefixes
const URL_REGEX = /(https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_+.~#?&/=]*)|www\.[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_+.~#?&/=]*))/gi;


/**
 * Converts text with URLs into React elements with clickable hyperlinks
 * @param text - The text that may contain URLs
 * @returns Array of React elements (text and links)
 */
export const linkifyText = (text: string): React.ReactNode => {
  if (!text) return text;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  
  // Reset regex lastIndex
  URL_REGEX.lastIndex = 0;
  
  let match;
  let matchCount = 0;
  
  while ((match = URL_REGEX.exec(text)) !== null) {
    const url = match[0];
    const index = match.index;
    matchCount++;
    
    // Add text before the URL
    if (index > lastIndex) {
      const textBefore = text.substring(lastIndex, index);
      parts.push(
        <span key={`text-${index}`}>{textBefore}</span>
      );
    }
    
    // Ensure URL has protocol for href
    let href = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      href = 'https://' + url;
    }
    
    // Add the hyperlink
    parts.push(
      <a
        key={`link-${index}`}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:opacity-80 transition-opacity"
        onClick={(e) => e.stopPropagation()}
      >
        {url}
      </a>
    );
    
    lastIndex = index + url.length;
  }
  
  // Add remaining text after the last URL
  if (lastIndex < text.length) {
    const textAfter = text.substring(lastIndex);
    parts.push(
      <span key={`text-end-${lastIndex}`}>{textAfter}</span>
    );
  }
  
  // If no URLs were found, return the original text
  return parts.length > 0 ? <>{parts}</> : text;
};

/**
 * Checks if a string contains any URLs
 * @param text - The text to check
 * @returns boolean indicating if URLs are present
 */
export const containsUrl = (text: string): boolean => {
  URL_REGEX.lastIndex = 0;
  return URL_REGEX.test(text);
};
