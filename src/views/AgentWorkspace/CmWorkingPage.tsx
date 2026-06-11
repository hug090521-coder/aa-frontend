import { CallSummaryNewProvider } from "@/components/cm-working/transcriptions/lib/CallSummaryNewProvider";
import CMWorking from "./CmWorking";

const CmWorkingPage = () => {
    return (
        <CallSummaryNewProvider>
            <CMWorking />
        </CallSummaryNewProvider>
    );
};

export default CmWorkingPage;
