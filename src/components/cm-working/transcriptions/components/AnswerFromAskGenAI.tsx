import { type AskGenAI } from "@/entities/Call/types"
import { formatDatetimeAndHour } from "@/lib/utils";
import {
    FaRegClock,
} from "react-icons/fa6";
import { RiCopilotFill } from "react-icons/ri";
import { FaRegQuestionCircle } from "react-icons/fa";

type Props = {
    askGenAI: AskGenAI,
    index: number
}

export const AnswerFromAskGenAI = ({
    askGenAI,
    index,
}: Props) => {

    const {
        question,
        answer,
        createdAt,
    } = askGenAI;

    return (
        <div className="flex flex-col text-sm gap-1.5 text-black"
            key={index}
        >
            <p className="flex items-center gap-1.5 text-gray-500 text-[13px] italic">
                <FaRegClock size={14} className="text-primary" />
                {formatDatetimeAndHour(new Date(createdAt))}
            </p>
            <p className="flex font-semibold items-start gap-1.5 ">
                <span className="pt-0.5">
                    <FaRegQuestionCircle size={15} className="text-primary" />
                </span>
                {question}
            </p>
            <p className="flex items-start gap-1.5 ">
                <span className="pt-0.5">
                    <RiCopilotFill size={16} className="text-primary" />
                </span>
                <span
                    className="whitespace-pre-line "
                    dangerouslySetInnerHTML={{
                        __html: answer?.replace('\n\n', '') || ''
                    }}
                />
            </p>
        </div>
    )
}