import { AnswerFromAskGenAI } from "@/components/cm-working/transcriptions/components/AnswerFromAskGenAI";
import { type AskGenAI } from "@/entities/Call/types";

type Props = {
    askGenAIs: AskGenAI[]
}
export const GenAI = ({
    askGenAIs,
}: Props) => {

    return (
        <div className="flex flex-col items-start gap-2 p-1">
            {askGenAIs.map((askGenAI, index) => {
                const isLast = index === askGenAIs.length - 1;
                return (
                    <>
                        <AnswerFromAskGenAI
                            askGenAI={askGenAI}
                            index={index}
                        />
                        {!isLast &&
                            <hr className="w-full mt-3" />
                        }
                    </>)
            })}
        </div>
    )
}