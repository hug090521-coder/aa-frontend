import { createContext, type ReactNode } from "react";
import { type Call } from "@/entities/Call/types";
import { useParams } from "react-router-dom";
import { useCallDetailById } from "@/entities/CallHistoryDetail/service/callHistoryDetailService";



type SilentMonitoringContextType = {
    callId: string | undefined,
    currentCallDetail?: Call | undefined;
    isLoadingCurrentCallDetail: boolean;
    isErrorCurrentCallDetail: boolean;
}

export const SilentMonitoringContext = createContext<
    SilentMonitoringContextType | undefined
>(undefined);

export const SilentMonitoringProvider = ({
    children,
}: { children: ReactNode }) => {

    const { callId } = useParams();

    const {
        data: currentCallDetail,
        isLoading: isLoadingCurrentCallDetail,
        isError: isErrorCurrentCallDetail,
    } = useCallDetailById(callId as string);

    return (
        <SilentMonitoringContext.Provider
            value={{
                callId,
                currentCallDetail,
                isLoadingCurrentCallDetail,
                isErrorCurrentCallDetail,
            }}
        >
            {children}
        </SilentMonitoringContext.Provider>
    )
};

