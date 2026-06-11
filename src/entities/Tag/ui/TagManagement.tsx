import { useMemo, useState } from "react";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Badge } from "@/components/shadcn/badge";
import { X, Plus } from "lucide-react";
import { tagService } from "../service/tagService";
import type { Tag, TagOnCall } from "../types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useTranslation from "@/utils/hooks/useTranslation";
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper";
import { PermissionCode } from "@/@types/users";
import { callHistoriesQueryKey } from "@/entities/CallHistory/service/callHistoryService";
import { usePermissions } from "@/hooks/usePermissions";
import { Notification, toast } from "@/components/ui";

interface TagManagementProps {
  callId: string;
}

export function TagManagement({ callId }: TagManagementProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [newTagName, setNewTagName] = useState("");
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const { hasPermission } = usePermissions();

  // Get tags for this call
  const { data: callTags = [], refetch: refetchCallTags } = useQuery({
    queryKey: ["call-tags", callId],
    queryFn: () => tagService.getTagsByCall(callId),
    enabled: !!callId,
  });

  // Create new tag mutation
  const createTagMutation = useMutation({
    mutationFn: (input: { name: string; color?: string }) =>
      tagService.createTag(input),
    onSuccess: (newTag: Tag) => {
      setNewTagName("");
      setIsCreatingNew(false);
      // Automatically add the new tag to the call
      addTagToCallMutation.mutate({
        callId,
        tagId: newTag.id,
      });
    },
    onError: () => {
      toast.push(
        <Notification
          // title={t("common.duplicateError")}
          type={"danger"}
        >
          {t("callHistoryDetail.tags.createTagFailed")}
        </Notification>
      )
    },
  });

  // Add tag to call mutation
  const addTagToCallMutation = useMutation({
    mutationFn: (input: { callId: string; tagId: string }) =>
      tagService.addTagToCall(input),
    onSuccess: () => {
      refetchCallTags();
      queryClient.invalidateQueries({ queryKey: [callHistoriesQueryKey] });
      queryClient.invalidateQueries({ queryKey: ["call-tags", callId] });

      toast.push(
        <Notification
          // title={t("common.addCompleted")}
          type={"success"}
        >
          {t("callHistoryDetail.tags.tagAddedSuccess")}
        </Notification>
      )
    },
    onError: (error) => {
      toast.push(
        <Notification
          // title={t("common.duplicateError")}
          type={"danger"}
        >
          {t("callHistoryDetail.tags.addTagFailed")}
        </Notification>
      )
      console.error("Add tag to call error:", error);
    },
  });

  // Remove tag from call mutation
  const removeTagFromCallMutation = useMutation({
    mutationFn: (input: { callId: string; tagId: string }) =>
      tagService.removeTagFromCall(input),
    onSuccess: () => {
      refetchCallTags();
      queryClient.invalidateQueries({ queryKey: ["call-tags", callId] });
      queryClient.invalidateQueries({ queryKey: [callHistoriesQueryKey] });

      toast.push(
        <Notification
          // title={t("common.deleteCompleted")}
          type={"success"}
        >
          {t("callHistoryDetail.tags.tagRemovedSuccess")}
        </Notification>
      )
    },
    onError: (error) => {
      toast.push(
        <Notification
          // title={t("common.error")}
          type={"danger"}
        >
          {t("callHistoryDetail.tags.removeTagFailed")}
        </Notification>
      )
      console.error("Remove tag from call error:", error);
    },
  });

  const handleCreateTag = () => {
    if (!newTagName.trim()) return;

    createTagMutation.mutate({
      name: newTagName.trim(),
    });
  };

  const handleRemoveTag = (tagId: string) => {
    removeTagFromCallMutation.mutate({
      callId,
      tagId,
    });
  };

  const isDeleteManualTagPermission = useMemo(
    () => hasPermission(PermissionCode.DELETE_MANUAL_TAGS),
    [hasPermission]
  );

  const isDeleteAutoTagPermission = useMemo(
    () => hasPermission(PermissionCode.DELETE_AUTO_TAGS),
    [hasPermission]
  );

  return (
    <div className="space-y-4">
      {/* Current Tags */}
      <div>
        <div className="flex flex-wrap gap-2">
          {callTags.length === 0 ? (
            <p className="text-sm text-gray-500">
              {t("callHistoryDetail.tags.noTagsAdded")}
            </p>
          ) : (
            callTags.map((tagOnCall: TagOnCall) => (
              <Badge
                key={tagOnCall.tag.id}
                variant="secondary"
                className="flex items-center gap-1"
                style={{ backgroundColor: tagOnCall.tag.color || undefined }}
              >
                {tagOnCall.tag.name}
                {((isDeleteManualTagPermission &&
                  tagOnCall.type === "manual") ||
                  (isDeleteAutoTagPermission && tagOnCall.type === "auto")) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0 hover:bg-transparent"
                    onClick={() => handleRemoveTag(tagOnCall.tag.id)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </Badge>
            ))
          )}
        </div>
      </div>

      {/* Add Tag Section */}
      <div className="space-y-3">
        {/* Create new tag */}
        <RequiredPermissionsWrapper
          permissions={PermissionCode.ADD_MANUAL_TAGS}
        >
          <div className="space-y-2">
            {!isCreatingNew ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCreatingNew(true)}
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                {t("callHistoryDetail.tags.createNewTag")}
              </Button>
            ) : (
              <div className="flex gap-2">
                <Input
                  placeholder={t("callHistoryDetail.tags.enterTagName")}
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleCreateTag()}
                  autoFocus
                />
                <Button
                  size="sm"
                  onClick={handleCreateTag}
                  disabled={!newTagName.trim() || createTagMutation.isPending}
                >
                  {createTagMutation.isPending
                    ? "..."
                    : t("callHistoryDetail.tags.save")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsCreatingNew(false);
                    setNewTagName("");
                  }}
                >
                  {t("callHistoryDetail.tags.cancel")}
                </Button>
              </div>
            )}
          </div>
        </RequiredPermissionsWrapper>
      </div>
    </div>
  );
}
