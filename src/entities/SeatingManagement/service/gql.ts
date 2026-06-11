import { gql } from "graphql-request";

export const GET_INCALL_LIST = gql`
  query getCalls($agentName: String, $groupId: String) {
    calls(status: "in-call", groupId: $groupId, agentName: $agentName) {
      totalPage
      totalItem
      results {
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
  }
`;

/**
 * Lấy nhóm user đang quản lý
 */
export const GET_GROUP_BY_USER = gql`
  query UserOnGroupByUser($status: String) {
    userOnGroupByUser(status: $status) {
      id
      name
    }
  }
`;

export const GET_MANAGED_USER = gql`
  query UserManaged {
    userManaged {
      id
      username
      email
      firstName
      lastName
      avatarUrl
      specialTracking
      extension
      statusGenesys
      genesysData
      groupIds
      statusChangedTime
      lastCallTime
    }
  }
`

export const FETCH_LAST_CALL_BY_AGENT = gql`
  query calls($ids: [ID!]!) {
    lastCalls(ids: $ids) {
      id
      start
      end
      phone
      status
      type
      callType
      agentId
      createdAt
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
      transferCall {
        id
        callType
      }
      mainCallId
    }
  }
`;

// lastCall {
//   id
//   start
//   end
//   phone
//   duration
//   status
//   type
//   callType
//   agentId
//   createdAt
//   warningLabel {
//     id
//     createdAt
//     updatedAt
//     name
//     description
//     type
//     active
//   }
//   holdStatus
//   holdDuration
//   holdTimes
//   raiseHand {
//     isActive
//     count
//     lastRaiseTime
//     expireAt
//   }
//   bannedKeywords
//   customerEmotion {
//     status
//     trend
//   }
//   transferCall {
//     id
//     callType
//   }
//   mainCallId
// }

export const UPDATE_SPECIAL_TRACKING = gql`
  mutation updateUserSpecialTracking($id: ID!, $specialTracking: Boolean!) {
    updateUserSpecialTracking(id: $id, specialTracking: $specialTracking)
  }
`;
