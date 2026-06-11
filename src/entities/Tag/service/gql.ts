import { gql } from "graphql-request";

export const GET_TAGS = gql`
  query getTags($page: Int = 1, $limit: Int = 20, $name: String) {
    getTags(page: $page, limit: $limit, name: $name) {
      results {
        id
        name
        color
        metadata
        createdAt
        updatedAt
      }
      totalCount
      totalPages
    }
  }
`;

export const GET_TAGS_BY_CALL = gql`
  query getTagsByCall($callId: String!) {
    getTagsByCall(callId: $callId) {
      type
        tag {
            id
            createdAt
            updatedAt
            name
            color
            metadata
        }
    }
  }
`;

export const CREATE_TAG = gql`
  mutation createTag($input: CreateTagInput!) {
    createTag(input: $input) {
      id
      name
      color
      metadata
      createdAt
      updatedAt
    }
  }
`;

export const ADD_TAG_TO_CALL = gql`
  mutation addTagToCall($input: AddTagToCallInput!) {
    addTagToCall(input: $input) {
      id
      createdAt
      updatedAt
      tagId
      callId
      tag {
        id
        name
        color
        metadata
        createdAt
        updatedAt
      }
    }
  }
`;

export const REMOVE_TAG_FROM_CALL = gql`
  mutation removeTagFromCall($input: RemoveTagFromCallInput!) {
    removeTagFromCall(input: $input)
  }
`;

export const SEARCH_TAGS_BY_NAME = gql`
  query searchTagsByName($name: String!) {
    searchTagsByName(name: $name) {
      id
      name
      color
      metadata
      createdAt
      updatedAt
    }
  }
`;
