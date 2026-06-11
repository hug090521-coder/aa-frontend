import { CMWorking } from "@/entities/CMWorking/ui/CMWorking";
import { Helmet } from "react-helmet-async"

export const CMWorkingView = () => {

    return (
        <>
            <Helmet>
                <title>{`CM Working  – Agent Assist`}</title>
            </Helmet>
            <CMWorking />
        </>
    )
}