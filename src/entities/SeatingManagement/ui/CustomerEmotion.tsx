import React from 'react'
import { EMOTION, getEmotionIcon } from '../constant/Emotions'
import { LuChevronsDown, LuChevronsUp } from 'react-icons/lu'

type Props = {
    emotionData?: CustomerEmotion
}

function CustomerEmotion({ emotionData }: Props) {
    if (!emotionData) return null;

    const emotionColor = EMOTION[emotionData?.status]?.color

    const TrendIcon = () => {
        if (emotionData?.trend === 'up') {
            return <LuChevronsUp className='size-4' style={{ color: "#EF4444" }} />
        } else if (emotionData?.trend === 'down') {
            return <LuChevronsDown className='size-4' style={{ color: "#EF4444" }} />
        } else {
            return null
        }
    }

  return (
    <div className='flex items-center'>
        {getEmotionIcon(emotionData?.status || "")}
        <div className="ml-1">
            {TrendIcon()}
        </div>
    </div>
  )
}

export default CustomerEmotion