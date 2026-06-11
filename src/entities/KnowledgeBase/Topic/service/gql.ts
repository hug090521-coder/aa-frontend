import { gql } from "graphql-request";

export const GET_TOPICS_BY_PAGE = gql`
  query getTopicPagings(
    $title: String
    $page: Int!
    $limit: Int!
    $createdAtFrom: Timestamp
    $createdAtTo: Timestamp
    $tags: [String!]
    $priorities: [Float!]
    $orderBy: TopicsOrderByInput
  ) {
    topics(
      title: $title
      page: $page
      limit: $limit
      priorities: $priorities
      tags: $tags
      createdAtFrom: $createdAtFrom
      createdAtTo: $createdAtTo
      orderBy: $orderBy
    ) {
      results {
        id
        title
        tag
        locale
        priority
        type
        createdAt
        keywords {
          id
          text
        }
        knowledgeBases {
          id
          name
          content
        }
      }
      totalItem
      totalPage
    }
  }
`;

export const CREATE_NEW_TOPIC = gql`
  mutation createTopic(
    $title: String!
    $locale: String!
    $type: String!
    $tag: String!
    $priority: Int!
  ) {
    createTopic(
      title: $title
      locale: $locale
      type: $type
      tag: $tag
      priority: $priority
    ) {
      id
      title
    }
  }
`;

export const EDIT_TOPIC = gql`
  mutation updateTopic(
    $id: ID!
    $title: String!
    # $locale: String!
    # $type: String!
    # $tag: String!
    $priority: Int!
  ) {
    updateTopic(
      id: $id
      title: $title
      # locale: $locale
      # type: $type
      # tag: $tag
      priority: $priority
    ) {
      id
      title
    }
  }
`;

export const DELETE_TOPIC = gql`
  mutation deleteTopic($topicId: ID!) {
    deleteTopic(id: $topicId)
  }
`;

export const UPDATE_TOPIC_PRIORITY_BY_IDS = gql`
  mutation updateTopicPriorityByIds(
      $ids: [ID!]!
      $priority: Int
    ) {
    updateTopicPriorityByIds(
      ids: $ids
      priority: $priority
    )
  }
`;

export const GET_PUBLIC_DOCUMENT = gql`
	query publicDocument($topicId: ID!) {
		publicDocument(topicId: $topicId)
	}
`