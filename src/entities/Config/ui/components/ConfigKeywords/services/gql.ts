import { gql } from "graphql-request";

export const GET_ALERTS_KEYWORDS = gql`
  query AlertKeywords(
    $page: Int!
    $limit: Int!
    $from: Timestamp
    $to: Timestamp
    $text: String
    $color: [String!]
    $speaker: [String!]
    $orderBy: AlertKeywordOrderByInput
  ) {
    alertKeywords(
      page: $page
      limit: $limit
      from: $from
      to: $to
      orderBy: $orderBy
      text: $text
      color: $color
      speaker: $speaker
    ) {
      totalPage
      totalItem
      results {
        id
        text
        speaker
        color
        triggerThreshold
        createdAt
        updatedAt
      }
    }
  }
`;

export const CHECK_EXIST_ALERTS_KEYWORDS = gql`
  query CheckExistingAlertKeywords(
    $text: [String!]!
    $speaker: String!
    $color: String
    $triggerThreshold: Float!
  ) {
    checkExistingAlertKeywords(
        text: $text
        speaker: $speaker
        color: $color
        triggerThreshold: $triggerThreshold
    ) {
        id
        text
        speaker
        color
        triggerThreshold
        updatedAt
    }
  }
`;

export const CREATE_ALERTS_KEYWORDS = gql`
  mutation createAlertKeyword(
    $text: [String!]!
    $speaker: String!
    $color: String
    $triggerThreshold: Float!
  ) {
    createAlertKeyword(
      text: $text
      speaker: $speaker
      color: $color
      triggerThreshold: $triggerThreshold
    ) {
      id
      text
      speaker
      color
      triggerThreshold
      createdAt
      updatedAt
    }
  }
`;

export const UPDATE_ALERTS_KEYWORDS = gql`
  mutation updateAlertKeyword(
    $id: String!
    $text: String!
    $speaker: String!
    $triggerThreshold: Float!
    $color: String
  ) {
    updateAlertKeyword(
      id: $id
      text: $text
      speaker: $speaker
      triggerThreshold: $triggerThreshold
      color: $color
    ) {
      id
      text
      speaker
      color
      triggerThreshold
      createdAt
      updatedAt
    }
  }
`;

export const DELETE_ALERTS_KEYWORDS = gql`
  mutation deleteAlertKeywords($ids: [String!]!) {
    deleteAlertKeywords(ids: $ids)
  }
`;
