import { useContext } from "react";
import { CallSummaryContext } from "./CallSummaryProvider";

export const useCallSummary = () => {

    const context = useContext(CallSummaryContext);

    if (context === undefined) {
        throw new Error(
            'useCallSummary must be used inside CallSummaryProvider',
        );
    }

    return context;
}