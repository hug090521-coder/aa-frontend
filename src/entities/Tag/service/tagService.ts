import { graphClient } from "@/services/graphql/graphqlClient";
import type { Tag, CreateTagInput, AddTagToCallInput, RemoveTagFromCallInput, TagOnCall } from "../types";
import * as gql from "./gql";

export const tagService = {
  async getTags(page: number = 1, limit: number = 20, name?: string) {
    const response = await graphClient.request(gql.GET_TAGS, {
      page,
      limit,
      name,
    }) as { getTags: { results: Tag[], totalCount: number, totalPages: number } };
    return response.getTags;
  },

  async getTagsByCall(callId: string): Promise<TagOnCall[]> {
    const response = await graphClient.request(gql.GET_TAGS_BY_CALL, {
      callId,
    }) as { getTagsByCall: TagOnCall[] };
    return response.getTagsByCall;
  },

  async createTag(input: CreateTagInput): Promise<Tag> {
    const response = await graphClient.request(gql.CREATE_TAG, {
      input,
    }) as { createTag: Tag };
    return response.createTag;
  },

  async addTagToCall(input: AddTagToCallInput) {
    const response = await graphClient.request(gql.ADD_TAG_TO_CALL, {
      input,
    }) as { addTagToCall: any };
    return response.addTagToCall;
  },

  async removeTagFromCall(input: RemoveTagFromCallInput): Promise<boolean> {
    const response = await graphClient.request(gql.REMOVE_TAG_FROM_CALL, {
      input,
    }) as { removeTagFromCall: boolean };
    return response.removeTagFromCall;
  },

  async searchTagsByName(name: string): Promise<Tag[]> {
    const response = await graphClient.request(gql.SEARCH_TAGS_BY_NAME, {
      name,
    }) as { searchTagsByName: Tag[] };
    return response.searchTagsByName;
  },
};
