import { useContext } from "react";
import { CallSummaryNewContext } from "./CallSummaryNewProvider";

export const useCallSummaryNew = () => {

    const context = useContext(CallSummaryNewContext);

    if (context === undefined) {
        throw new Error(
            'useCallSummaryNew must be used inside CallSummaryNewProvider',
        );
    }

    return context;
}