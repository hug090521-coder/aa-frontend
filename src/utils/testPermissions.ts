// Test script to validate permission logic
// This can be used for debugging or testing in browser console

import { PermissionCode } from '@/@types/users';

// Mock user data for testing
const mockUsers = {
  superAdmin: {
    id: '1',
    permissions: [PermissionCode.ALL]
  },
  chatUser: {
    id: '2', 
    permissions: [PermissionCode.LIVE_CHAT, PermissionCode.VIEW_DASHBOARD]
  },
  noPermissions: {
    id: '3',
    permissions: []
  },
  noChatUser: {
    id: '4',
    permissions: [PermissionCode.VIEW_DASHBOARD, PermissionCode.VIEW_USER_LIST]
  }
};

// Test permission logic
export const testPermissions = () => {
  const testCases = [
    {
      user: mockUsers.superAdmin,
      permission: PermissionCode.LIVE_CHAT,
      expected: true,
      description: 'Super admin should have LIVE_CHAT access'
    },
    {
      user: mockUsers.chatUser,
      permission: PermissionCode.LIVE_CHAT,
      expected: true,
      description: 'Chat user should have LIVE_CHAT access'
    },
    {
      user: mockUsers.noPermissions,
      permission: PermissionCode.LIVE_CHAT,
      expected: false,
      description: 'User with no permissions should not have LIVE_CHAT access'
    },
    {
      user: mockUsers.noChatUser,
      permission: PermissionCode.LIVE_CHAT,
      expected: false,
      description: 'User without LIVE_CHAT permission should not have access'
    }
  ];

  console.log('🧪 Testing Permission Logic:');
  
  testCases.forEach(testCase => {
    const hasPermission = testCase.user.permissions?.includes(PermissionCode.ALL) || 
                         testCase.user.permissions?.includes(testCase.permission) || 
                         false;
    
    const passed = hasPermission === testCase.expected;
    console.log(
      `${passed ? '✅' : '❌'} ${testCase.description}:`,
      `Expected: ${testCase.expected}, Got: ${hasPermission}`
    );
  });
};

export default testPermissions;
