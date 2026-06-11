/**
 * Test examples for linkifyText function
 * 
 * This is not an automated test, but examples to verify the function works correctly
 */

import { linkifyText, containsUrl } from './linkify';

// Test cases
const testCases = [
  {
    name: 'URL with https protocol',
    input: 'Check out https://www.google.com for more info',
    expected: 'Should create a clickable link for https://www.google.com'
  },
  {
    name: 'URL with http protocol',
    input: 'Visit http://example.com',
    expected: 'Should create a clickable link for http://example.com'
  },
  {
    name: 'URL with www prefix only',
    input: 'Go to www.github.com',
    expected: 'Should create a clickable link for www.github.com with https:// added'
  },
  {
    name: 'Multiple URLs in text',
    input: 'Check https://google.com and www.facebook.com',
    expected: 'Should create two clickable links'
  },
  {
    name: 'URL with query parameters',
    input: 'Search at https://google.com/search?q=react',
    expected: 'Should create a clickable link including query parameters'
  },
  {
    name: 'Text without URL',
    input: 'This is just plain text',
    expected: 'Should return the original text without changes'
  },
  {
    name: 'URL with path',
    input: 'Read more at https://github.com/facebook/react/issues/123',
    expected: 'Should create a clickable link including the full path'
  }
];

// Usage example in a React component:
// const MyComponent = () => {
//   const message = "Check out https://www.google.com for more info";
//   
//   return (
//     <div>
//       <p>{linkifyText(message)}</p>
//     </div>
//   );
// };

// Expected output in browser:
// <p>
//   Check out 
//   <a href="https://www.google.com" target="_blank" rel="noopener noreferrer" class="underline hover:opacity-80 transition-opacity">
//     https://www.google.com
//   </a>
//   for more info
// </p>

console.log('Test cases for linkifyText:');
testCases.forEach(testCase => {
  console.log(`\n${testCase.name}:`);
  console.log(`Input: "${testCase.input}"`);
  console.log(`Expected: ${testCase.expected}`);
  console.log(`Contains URL: ${containsUrl(testCase.input)}`);
  console.log(`Result:`, linkifyText(testCase.input));
});
