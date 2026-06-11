import { gql } from "graphql-request";

export const UPDATE_WORKINGID_INTO_CALL = gql`
  mutation updateWorkingIdIntoCall($callId: ID!, $email: String!) {
    updateWorkingIdIntoCall(callId: $callId, email: $email) {
      id
      createdAt
      updatedAt
      start
      end
      phone
      metadata
      agentId
      workingId
    }
  }
`;

export const GET_CALL_BY_ID = gql`
  query call($id: ID!) {
    call(id: $id) {
      id
      start
      end
      phone
      duration
      status
      type
      agentId
      agent {
        id
        username
        email
        firstName
        lastName
        avatarUrl
        status
        specialTracking
        refId
        roleIds
      }
      segments {
        id
        createdAt
        updatedAt
        callId
        channel
        index
        start
        end
        transcript
        transcriptNorm
        sentimentLabel
        emotionLabel
        sentimentScore
        conf
        metadata
        topics {
          id
          title
          locale
          type
          tag
          priority
          knowledgeBases {
            id
            name
            content
            topicId
          }
        }
        segmentsOnTopics {
          createdAt
          segmentId
          topicId
          textSearch
          tag
          documentFAQ
        }
        aiGuidanceTagOnSegment {
          id
          createdAt
          type
          name
          description
          segmentId
          properties
        }
      }
      aiChecklistOnCall {
        id
        name
        completed
        order
      }
      askGenAIs {
        id
        createdAt
        question
        answer
        callId
        askedById
      }
      aiGuidanceTagOnCall {
        createdAt
        name
        type
        description
      }
      warningLabel {
        id
        createdAt
        updatedAt
        name
        description
        type
        active
      }
      holdStatus
      holdDuration
      holdTimes
      raiseHand {
        isActive
        count
        lastRaiseTime
        expireAt
      }
    }
  }
`;

export const ASK_GEN_AI = gql`
  query askGenAI($question: String!, $callId: ID) {
    askGenAI(question: $question, callId: $callId) {
      id
      createdAt
      updatedAt
      question
      answer
      callId
      askedById
      metadata
    }
  }
`;

export const GET_LAST_CALL_BY_AGENT = gql`
  query calls($ids: [ID!]!) {
    lastCalls(ids: $ids) {
      id
      start
      end
      phone
      duration
      status
      type
      callType
      agentId
      createdAt
      agent {
        id
        username
        email
        firstName
        lastName
        avatarUrl
        status
        specialTracking
        refId
        roleIds
      }
      segments {
        id
        createdAt
        updatedAt
        callId
        channel
        index
        start
        end
        transcript
        transcriptNorm
        sentimentLabel
        emotionLabel
        sentimentScore
        conf
        metadata
        topics {
          id
          title
          locale
          type
          tag
          priority
          knowledgeBases {
            id
            name
            content
            topicId
          }
        }
        segmentsOnTopics {
          createdAt
          segmentId
          topicId
          textSearch
          tag
          documentFAQ
        }
        aiGuidanceTagOnSegment {
          id
          createdAt
          type
          name
          description
          segmentId
          properties
        }
      }
      aiChecklistOnCall {
        id
        name
        completed
        order
      }
      askGenAIs {
        id
        createdAt
        question
        answer
        callId
        askedById
      }
      aiGuidanceTagOnCall {
        createdAt
        name
        type
        description
      }
      warningLabel {
        id
        createdAt
        updatedAt
        name
        description
        type
        active
      }
      holdStatus
      holdDuration
      holdTimes
      raiseHand {
        isActive
        count
        lastRaiseTime
        expireAt
      }
      bannedKeywords
      customerEmotion {
        status
        trend
      }
      summaries {
        id
        summary
        metadata
        summaryTemplateId
        summaryTemplate {
          id
          name
        }
      }
      summaryHistory {
        id
        action
        summaryTemplateId
      }
      transferCall {
        id
        callType
      }
      mainCallId
    }
  }
`;

export const UPDATE_SENTIMENT_CALL = gql` 
  mutation UpdateSentimentCallById($data: SentimentCallInput!) {
    updateSentimentCallById(data: $data)
}
`