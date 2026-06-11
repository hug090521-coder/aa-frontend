import { TbMoodAngryFilled } from "react-icons/tb";
import { IoIosHappy } from "react-icons/io";
import { FaFaceSmile } from "react-icons/fa6";

export const EMOTION: {
  [key: string]: { color: string; key: string; icon: React.ReactNode };
} = {
  negative: {
    color: "#EF4444",
    key: "angry",
    icon: <TbMoodAngryFilled className="w-5 h-5 text-[#EF4444]" />,
  },
  neutral: {
    color: "#F39C12",
    key: "neutral",
    icon: <FaFaceSmile className="w-4 h-4 text-[#F39C12]" />,
  },
  positive: {
    color: "#27AE60",
    key: "smile",
    icon: <IoIosHappy className="w-5 h-5 text-[#27AE60]" />,
  },
};

export const getEmotionIcon = (emotion: string): React.ReactNode => {
  return EMOTION[emotion]?.icon
}
