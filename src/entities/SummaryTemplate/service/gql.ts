import { gql } from "graphql-request";


export const GET_SUMMARY_TEMPLATES_BY_PAGE = gql`
    query SummaryTemplates(
        $page: Int!
        $limit: Int!
        $createdAtFrom: Timestamp
        $createdAtTo: Timestamp
        $name: String
        $directions: [String!]
        $orderBy: SummaryTemplatesOrderByInput
    ) {
        summaryTemplates(
            page: $page, 
            limit: $limit,
            createdAtFrom: $createdAtFrom,
            createdAtTo: $createdAtTo,
            name: $name
            directions: $directions
            orderBy: $orderBy,
        ) {
            totalPage
            totalItem
            results {
                id
                name
                type
                createdAt
                updatedAt
                active
                isDefault
                deleted
                direction
                nodeGroupName
                nodes {
                    id
                    nodeGroupId
                    createdAt
                    name
                    code
                    description
                }
            }
        }
    }
`;

export const GET_SUMMARY_TEMPLATES_COMBOBOX = gql`
    query summaryTemplatesCombobox(
      $direction: String
    ) {
        summaryTemplatesCombobox(
          direction: $direction
        ) {
          id
          name
          type
          createdAt
          active
          isDefault
          deleted
          nodes {
              id
              nodeGroupId
              createdAt
              name
              code
              description
          }
        }
    }
`;

export const CREATE_NEW_SUMMARY_TEMPLATE = gql`
  mutation createSummaryTemplate(
    $data: CreateSummaryTemplateInput!
  ) {
    createSummaryTemplate(
        data: $data
    ) {
      id
    }
  }
`;

export const UPDATE_SUMMARY_TEMPLATE = gql`
  mutation updateSummaryTemplate(
    $data: UpdateSummaryTemplateInput!
  ) {
    updateSummaryTemplate(
        data: $data
    ) {
      id
    }
  }
`;

export const UPDATE_SUMMARY_TEMPLATE_ACTIVE = gql`
  mutation updateSummaryTemplateActive(
    $id: ID!
    $active: Boolean!
  ) {
    updateSummaryTemplateActive(
      id: $id,
      active: $active
    ) {
      id
      name
      type
      createdAt
      active
    }
  }
`;

export const SET_DEFAULT_SUMMARY_TEMPLATE = gql`
  mutation setDefaultSummaryTemplate(
    $id: ID!
    $isDefault: Boolean!
  ) {
    setDefaultSummaryTemplate(
      id: $id,
      isDefault: $isDefault
    ) {
      id
      name
      type
      createdAt
      isDefault
    }
  }
`;

export const DUPLICATE_SUMMARY_TEMPLATE = gql`
  mutation duplicateSummaryTemplate(
    $data: DuplicateSummaryTemplateInput!
  ) {
    duplicateSummaryTemplate(
      data: $data
    ) {
      id
      name
      type
      createdAt
      active
    }
  }
`;

export const DELETE_SUMMARY_TEMPLATE = gql`
  mutation deleteSummaryTemplate($id: ID!) {
    deleteSummaryTemplate(id: $id)
  }
`;

export const GET_NODE_GROUP = gql`
    query nodeGroups {
        nodeGroups {
            id
            name
            code
            direction
            nodes {
                id
                createdAt
                name
                code
                nodeGroupId
                description
            }
        }
    }
`;
