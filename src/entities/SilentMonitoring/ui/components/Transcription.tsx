import AgentMessage from "@/components/cm-working/transcriptions/AgentMessage"
import CustomerMessage from "@/components/cm-working/transcriptions/CustomerMessage"
import { type TranscriptionType } from "../../types"

type Props = {
    transcriptions: TranscriptionType[]
}
export const Transcription = ({
    transcriptions,
}: Props) => {

    return (
        <div className="flex flex-col gap-2 pt-2">
            {transcriptions.map(transcription => {
                if (transcription.channel === 'agent') {
                    return <AgentMessage
                        message={transcription.message}
                        sentimentlabel={transcription.sentimentLabel}
                        sentimentvalue={transcription.sentimentScore}
                        emotionlabel={transcription.emotionLabel}
                    />
                } else if (transcription.channel === 'customer') {
                    return <CustomerMessage
                        message={transcription.message}
                        sentimentlabel={transcription.sentimentLabel}
                        sentimentvalue={transcription.sentimentScore}
                        emotionlabel={transcription.emotionLabel}
                    />
                }
                return <></>
            })}
        </div>
    )
}