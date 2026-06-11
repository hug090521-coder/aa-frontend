import { gql } from "graphql-request";

export const GET_CALL_BY_ID = gql`
  query call($id: ID!) {
    call(id: $id) {
      id
      createdAt 
      updatedAt 
      start
      end
      phone
      metadata 
      agentId
      sentiments 
      duration
      audioUrl
      agentAudioUrl
      customerAudioUrl
      timeSpeech
      type
      callType 
      # endSession # Not used
      gender
      status 
      holdStatus
      holdDuration
      holdTimes
      emotion
      mainCallId
      agent {
        id
        firstName
        lastName
        avatarUrl
        username
        email
        refId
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
        # transcript # Only use transcriptNorm
        transcriptNorm
        sentimentLabel
        sentimentScore
        emotionLabel
        emotionScore
        # conf 
        metadata 
        # topics {
        #   id
        #   title
        #   locale
        #   type
        #   tag
        #   priority # Not used
        #   knowledgeBases {
        #     id
        #     name
        #     content
        #     topicId
        #   }
        # }
        segmentsOnTopics {
          createdAt
          segmentId
          topicId
          textSearch
          tag
          documentFAQ
        }
        aiGuidanceTagOnSegment {
          createdAt
          type
          name
          description
        }
        agent {
          id
          username
          email
          firstName
          lastName
          avatarUrl
        }
      }
      # summary { # Not used - only use summaries array
      #   summary
      #   metadata
      #   summaryTemplate {
      #     name
      #   }
      # }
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
      warningLabel {
        id
        createdAt
        name
        description
        type
        segmentStart 
        code 
        metadata 
      }
      summaryTemplates {
        id
        name
        deleted
      }
      aiChecklistOnCall { 
        id
        name
        completed
        order
      }
      aiChecklistOnCallDetail {
        id
        name
        completed
        order
      }
      summaryHistory {
        id
        createdAt
        action
        callId
        summaryTemplateId
        actorId
        # oldSummary # Not displayed
        # newSummary # Not displayed
        summaryTemplate {
          id
          name
          type
        }
        actor {
          username
          email
          firstName
          lastName
          avatarUrl
        }
      }
      askGenAIs { 
        id
        createdAt
        question
        answer
        callId
        askedById
      }
      askGenAIsDetail {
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
        segmentId
        # segment {
        #   channel
        #   start
        #   end
        # }
      }
      summaryReports {
        id
        createdAt
        updatedAt
        callId
        templateId
        authorId
        nodeErrors
      }
      customerEmotion {
        status
        trend
      }
    }
  }
`;

export const GET_CALL_DETAIL_BY_ID = gql`
  query call($id: ID!) {
    call(id: $id) {
      id
      createdAt
      updatedAt
      start
      end
      phone
      metadata
      agentId
      sentiments
      duration
      audioUrl
      agentAudioUrl
      customerAudioUrl
      timeSpeech
      type
      callType
      endSession
      gender
      status
      holdStatus
      holdDuration
      holdTimes
      emotion
      mainCallId
      agent {
        id
        firstName
        lastName
        avatarUrl
        email
        refId
      }
      segments {
        id
        createdAt
        callId
        channel
        index
        start
        end
        transcriptNorm
        sentimentLabel
        sentimentScore
        emotionLabel
        emotionScore
        # aiGuidanceTagOnSegment {  => Lấy giá trị từ aiGuidanceTagOnCall 
        #   createdAt
        #   type
        #   name
        #   description
        # }
        agent {
          id
          username
          email
          firstName
          lastName
          avatarUrl
        }
      }
      # summary {
      #   summary
      #   metadata
      #   summaryTemplate {
      #     name
      #   }
      # }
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
      warningLabel {
        id
        createdAt
        name
        description
        type
        segmentStart
        code
        metadata
      }
      summaryTemplates {
        id
        name
        deleted
      }
      aiChecklistOnCallDetail {
        id
        name
        completed
        order
      }
      summaryHistory {
        id
        createdAt
        action
        callId
        summaryTemplateId
        actorId
        oldSummary
        newSummary
        summaryTemplate {
          id
          name
          type
        }
        actor {
          email
          firstName
          lastName
        }
      }
      askGenAIsDetail {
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
        segmentId
      }
      summaryReports {
        id
        createdAt
        updatedAt
        callId
        templateId
        authorId
        nodeErrors
      }
      customerEmotion {
        status
        trend
      }
    }
  }
`;

export const EDIT_CALL_SUMMARY = gql`
  mutation editCallSummary($summaryId: ID!, $newSummary: String!) {
    editCallSummary(summaryId: $summaryId, newSummary: $newSummary) {
      id
    }
  }
`;

export const GET_MEMOS_BY_CALL_ID = gql`
  query Memos($callId: String!) {
    memos(callId: $callId) {
      id
      createdAt
      updatedAt
      callId
      content
      time
      createdBy {
        id
        username
        avatarUrl
        firstName
        lastName
      }
    }
  }
`;

export const CREATE_MEMO = gql`
  mutation createMemo(
    $callId: String!
    $content: String!
    $createdById: String!
    $time: Float!
  ) {
    createMemo(
      callId: $callId
      content: $content
      createdById: $createdById
      time: $time
    ) {
      id
      createdAt
      updatedAt
      callId
      content
      time
      createdById
      createdBy {
        id
        username
        avatarUrl
        firstName
        lastName
      }
    }
  }
`;

export const UPDATE_MEMO = gql`
  mutation updateMemo($id: String!, $content: String!) {
    updateMemo(id: $id, content: $content) {
      id
      content
    }
  }
`;

export const DELETE_MEMO = gql`
  mutation deleteMemo($id: String!) {
    deleteMemo(id: $id) {
      id
    }
  }
`;

export const GET_CHAT_BY_AGENT_ID = gql`
  query conversationHistory($userIds: [String!]!, $from: Timestamp, $to: Timestamp, $orderBy: String) {
    conversationHistory(userIds: $userIds, from: $from, to: $to, orderBy: $orderBy) {
      id
      senderId
      conversationId
      text
      timestamp
      sender {
        id
        firstName
        lastName
        email
        username
      }
      receiver {
        id
        username
        email
        firstName
        lastName
      }
    }
  }
`;

export const MARK_DOCUMENT_FAQ_READ = gql`
  mutation markDocumentFAQRead(
    $segmentId: String!
    $topicId: String!
    $topicIdInDocument: String!
  ) {
    markDocumentFAQRead(
      segmentId: $segmentId
      topicId: $topicId
      topicIdInDocument: $topicIdInDocument
    ) 
  }
`;

export const GET_SEGMENT_ON_TOPICS_BY_CALL_ID = gql`
  query segmentsOnTopicsByCallId($callId: String!) {
    segmentsOnTopicsByCallId(callId: $callId) {
      createdAt
      segmentId
      topicId
      textSearch
      tag
      documentFAQ
    }
  }
`;

export const GET_SEGMENT_BY_ID = gql`
  query Segment(
    $id: ID!
  ) {
    segment(
      id: $id
    ) {
        id
        callId
        channel
        index
        start
        end
        transcriptNorm
        sentimentLabel
        sentimentScore
        emotionLabel
        emotionScore
    }
  }
`;
