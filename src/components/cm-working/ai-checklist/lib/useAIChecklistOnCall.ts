import { useState } from "react"


export const useAIChecklistOnCall = () => {

    const [isShow, setIsShow] = useState<boolean>(true);

    return {
        isShow,
        setIsShow,
    }
}