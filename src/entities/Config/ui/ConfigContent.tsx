import { ALERT_TYPE } from "../types"
import { ConfigEmotion } from "./components/ConfigEmotion"
import { ConfigLength } from "./components/ConfigLength"
import ConfigConcurrentAccess from "./components/ConfigConcurrentAccess"
import ConfigHoldcall from "./components/ConfigHoldcall"
import { ConfigKeywords } from "./components/ConfigKeywords"


export const ConfigContent = ({ type, configId, metadata }: { type: string, configId: string, metadata: any }) => {

    switch (type) {
        case ALERT_TYPE.Emotion:
            return <ConfigEmotion configId={configId} metadata={metadata} />
        case ALERT_TYPE.Length:
            return <ConfigLength configId={configId} metadata={metadata} />
        case ALERT_TYPE.Keywords:
            return <ConfigKeywords configId={configId} metadata={metadata} />
        case ALERT_TYPE.Holdcall:
            return <ConfigHoldcall configId={configId} metadata={metadata} />
        case ALERT_TYPE.ConcurrentAccess:
            return <ConfigConcurrentAccess configId={configId} metadata={metadata} />
        default:
            return <></>
    }
}