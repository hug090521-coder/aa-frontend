import { useCallback, useEffect, useRef, useState } from "react";
import type { SegmentOnTopic } from "@/entities/Call/types";
import { type AIChecklistOnCall } from "@/components/cm-working/ai-checklist/types";
import { fetchSegmentById } from "@/entities/CallHistoryDetail/service/segmentService";
import { type TranscriptionType } from "@/entities/SilentMonitoring/types";
import { CM_WORKING_CALL_STATUS } from "../constants/cmworking.constant";

export const useTranscriptManager = (
  callId: string | null,
  callStatus: string,
) => {
  const [uniqueTranscripts, setUniqueTranscripts] = useState<any[]>([]);
  const [segmentOnTopicSearchs, setSegmentOnTopicSearchs] = useState<SegmentOnTopic[]>([]);
  const [aiChecklistOnCalls, setAIChecklistOnCalls] = useState<AIChecklistOnCall[]>([]);
  const transcriptionsRef = useRef<TranscriptionType[]>([]);

  // hàm Lọc trùng topicId trong tất cả documentFAQ
  const dedupSegmentOnTopicSearchs = useCallback((segmentOnTopics: SegmentOnTopic[]) => {
    const seenTopicIds = new Set<string>();
    return segmentOnTopics
      .map((item) => {
        const filteredFAQ = (item.documentFAQ ?? []).filter((doc) => {
          if (seenTopicIds.has(doc.topicId)) return false;

          // if (getDuplicateDocQuantity(doc.topicId, segmentOnTopics) === 0) return false

          seenTopicIds.add(doc.topicId);
          return true;
        });
        return { ...item, documentFAQ: filteredFAQ };
      })
      .filter((item) => (item.documentFAQ?.length ?? 0) > 0);
  }, []);


  // Polling job to fetch missing emotionLabel
  useEffect(() => {
    if (!callId || callStatus !== CM_WORKING_CALL_STATUS.GENERATING) return;

    const POLLING_INTERVAL = 5000; // 5 seconds
    const MAX_CONCURRENT_REQUESTS = 5; // Limit concurrent API calls

    const fetchMissingEmotionLabels = async () => {
      const segmentsWithoutEmotion = transcriptionsRef.current
        .filter(t =>
          t.segmentId &&
          !t.emotionLabel
        )
        .slice(0, MAX_CONCURRENT_REQUESTS);

      if (segmentsWithoutEmotion.length === 0) return;

      // Fetch in parallel
      const promises = segmentsWithoutEmotion.map(async (transcript) => {
        try {
          const segment = await fetchSegmentById(transcript.segmentId!);
          if (segment?.emotionLabel) {
            return {
              segmentId: transcript.segmentId!,
              emotionLabel: segment.emotionLabel,
            };
          }
        } catch {
          return null;
        }
        return null;
      });

      const results = await Promise.all(promises);
      const validResults = results.filter(r => r !== null);

      // Batch update state once
      if (validResults.length > 0) {
        const emotionMap = new Map(
          validResults.map(r => [r!.segmentId, r!.emotionLabel])
        );
        setUniqueTranscripts((prev) =>
          prev.map((item) => {
            if (!item.segmentId) return item;
            const emotionLabel = emotionMap.get(item.segmentId);
            return emotionLabel
              ? { ...item, emotionLabel }
              : item;
          })
        );
      }
    };

    const intervalId = setInterval(fetchMissingEmotionLabels, POLLING_INTERVAL);

    // Initial fetch
    fetchMissingEmotionLabels();

    return () => {
      clearInterval(intervalId);
    };
  }, [callId, callStatus]);

  useEffect(() => {
    transcriptionsRef.current = uniqueTranscripts;
  }, [uniqueTranscripts]);



  return {
    uniqueTranscripts,
    setUniqueTranscripts,
    segmentOnTopicSearchs,
    setSegmentOnTopicSearchs,
    aiChecklistOnCalls,
    setAIChecklistOnCalls,
    dedupSegmentOnTopicSearchs,
  };
};