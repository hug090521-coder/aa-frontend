export type TChatMessage = {
  id: string;
  text: string;
  timestamp: number;
  type: string;
  senderId: string;
  conversationId: string;
  receiver: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
  };
  sender: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
  };
};