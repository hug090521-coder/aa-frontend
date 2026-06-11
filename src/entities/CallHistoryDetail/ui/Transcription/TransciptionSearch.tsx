import { Button } from "@/components/shadcn/button";
import useDebounce from "@/hooks/use-debounce";
import React, { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { LuChevronDown, LuChevronUp, LuSearch } from "react-icons/lu";
import type { Segment } from "@/entities/Call/types";
import useTranslation from "@/utils/hooks/useTranslation";

type TransciptionSearchProps = {
  segments: Segment[];
  transcriptRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  searchWords: string[];
  setSearchWords: React.Dispatch<React.SetStateAction<string[]>>;
  setCurrentSentenceIndex: React.Dispatch<React.SetStateAction<number>>;
  closeSearchInput: () => void;
};

function TransciptionSearch({
  segments,
  transcriptRefs,
  searchWords,
  setSearchWords,
  setCurrentSentenceIndex,
  closeSearchInput,
}: TransciptionSearchProps) {
  const { t } = useTranslation()
  const [searchIndex, setSearchIndex] = useState<number>(0);
  const [currentSearchIndex, setCurrentSearchIndex] = useState<number>(0);
  const [totalSearchResults, setTotalSearchResults] = useState<number>(0);
  const [searchResults, setSearchResults] = useState<
    { segment: Segment; index: number }[]
  >([]);


  const debouncedSearchWords = useDebounce(searchWords, 700);

  const handleSearch = () => {
    if (!searchWords[0].trim()) {
      setTotalSearchResults(0);
      setSearchResults([]);
      setSearchIndex(0);
      setCurrentSearchIndex(0);
      return;
    }

    const results = segments
      .map((segment, index) => ({
        segment,
        index,
      }))
      .filter(({ segment }) =>
        // Search không phân biệt chữ hoa chữ thường
        segment.transcriptNorm.toLowerCase().includes(searchWords[0].toLowerCase())
      );

    setTotalSearchResults(results.length);
    setSearchResults(results);
    setCurrentSearchIndex(0);
    setSearchIndex(0); // Reset search index when a new search is performed

    if (results.length > 0) {
      const { index: sentenceIndex } = results[0];
      transcriptRefs.current[sentenceIndex]?.scrollIntoView({
        behavior: "smooth",
      });
      setCurrentSentenceIndex(sentenceIndex);
      setCurrentSearchIndex(1);
    }
  };

  useEffect(() => {
    if (debouncedSearchWords) {
      handleSearch();
    }
  }, [debouncedSearchWords]);

  const clearSearch = () => {
    setSearchWords([""]);
    setTotalSearchResults(0);
    setSearchResults([]);
    setSearchIndex(0);
    setCurrentSearchIndex(0);
  };

  const moveToResult = (direction: "next" | "prev") => {
    if (searchResults.length > 0) {
      const offset = direction === "next" ? 1 : -1;
      const newIndex =
        (searchIndex + offset + searchResults.length) % searchResults.length;
      setSearchIndex(newIndex);
      const { index: sentenceIndex } = searchResults[newIndex];
      transcriptRefs.current[sentenceIndex]?.scrollIntoView({
        behavior: "smooth",
      });
      setCurrentSentenceIndex(sentenceIndex);
      setCurrentSearchIndex(newIndex + 1);
    }
  };

  const handleCloseSearch = () => {
    clearSearch();
    closeSearchInput();
  };

  return (
    <div
      id="search-conversation"
      className="flex items-center px-4 py-2 border-b gap-2"
    >
      <div className="flex items-center border rounded flex-grow">
        <div className="flex justify-center items-center w-8">
          <LuSearch className="w-4 h-4" />
        </div>
        <input
          type="text"
          placeholder={t('callHistoryDetail.searchCallDetailPlaceholder')}
          value={searchWords[0]}
          onChange={(e) => {
            const value = e.target.value;
            if (value === " " && searchWords[0] === "") {
              return;
            }
            setSearchWords([value]);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              moveToResult("next");
            }
          }}
          className="border-none px-2 py-1 flex-grow text-sm text-gray-600 focus-visible:outline-none placeholder:text-sm placeholder:text-gray-400"
        />
        {searchWords.length > 0 && (
          <div className="px-2">
            <button
              className="flex justify-center items-center w-5 h-5 rounded-full hover:bg-[#f2f5f9] hover:cursor-pointer transition-all"
              onClick={clearSearch}
            >
              <IoClose className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center">
        <div className="pl-2 w-12 flex justify-center">
          <span className="text-gray-500 text-xs select-none">
            {currentSearchIndex} / {totalSearchResults}
          </span>
        </div>
        <div className="flex items-center justify-center gap-1 px-2">
          <button
            className="flex justify-center items-center p-1 rounded-full hover:bg-[#f2f5f9] transition-all"
            onClick={() => moveToResult("prev")}
          >
            <LuChevronUp className="w-4 h-4" />
          </button>
          <button
            className="flex justify-center items-center p-1 rounded-full hover:bg-[#f2f5f9] transition-all"
            onClick={() => moveToResult("next")}
          >
            <LuChevronDown className="w-4 h-4" />
          </button>
        </div>
        <div className="">
          <Button
            variant="ghost"
            className="text-[#262626] text-xs px-3 py-2"
            onClick={handleCloseSearch}
          >
            {t('common.cancel')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default TransciptionSearch;
