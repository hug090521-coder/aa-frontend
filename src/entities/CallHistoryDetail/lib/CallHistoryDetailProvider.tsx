import { createContext, type ReactNode } from "react";
import { type Call } from "@/entities/Call/types";
import { useParams } from "react-router-dom";
import { useCallHistoryDetailById } from "../service/callHistoryDetailService";

// import { FFmpeg } from '@ffmpeg/ffmpeg';
// import { fetchFile } from '@ffmpeg/util';
// import coreURL from '@ffmpeg/core?url';
// import wasmURL from '@ffmpeg/core/wasm?url';

// const ffmpeg = new FFmpeg();
// ffmpeg.load({ coreURL, wasmURL });


type RecordDetailsViewContextType = {
    currentCallDetail?: Call | undefined;
    isLoadingCurrentCallDetail: boolean;
    // audioUrlMerged: string;
    // loadingMergeAudio: boolean;
}

export const CallHistoryDetailContext = createContext<
    RecordDetailsViewContextType | undefined
>(undefined);

export const CallHistoryDetailProvider = ({
    children,
}: { children: ReactNode }) => {

    const { callId } = useParams();

    // const [audioUrlMerged, setAudioUrlMerged] = useState<string>("");
    // const [loadingMergeAudio, setLoadingMergeAudio] = useState<boolean>(false);

    const {
        data: currentCallDetail,
        isLoading: isLoadingCurrentCallDetail,
        isError: isErrorCurrentCallDetail,
    } = useCallHistoryDetailById(callId as string);

    return (
        <CallHistoryDetailContext.Provider
            value={{
                currentCallDetail,
                isLoadingCurrentCallDetail,
                // audioUrlMerged,
                // loadingMergeAudio,
            }}
        >
            {children}
        </CallHistoryDetailContext.Provider>
    )
};
