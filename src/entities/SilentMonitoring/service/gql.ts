import { gql } from "graphql-request";

export const END_SESSION_CALL = gql`
  mutation endSessionCall(
    $callId: ID!
  ) {
    endSessionCall(
      callId: $callId
    ) 
  }
`;

