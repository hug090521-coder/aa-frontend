import { LuArmchair, LuAudioWaveform, LuBookOpen, LuUserCog, LuLayoutDashboard, LuPhoneCall, LuSettings } from 'react-icons/lu'
import CallHistorySvg from '@/assets/svg/CallHistorySvg'
import {
    PiArrowsInDuotone,
    PiBookOpenUserDuotone,
    PiBookBookmarkDuotone,
    PiAcornDuotone,
    PiBagSimpleDuotone,
} from 'react-icons/pi'

export type NavigationIcons = Record<string, JSX.Element>

const navigationIcon: NavigationIcons = {
    home: <LuLayoutDashboard />,
    singleMenu: <PiAcornDuotone />,
    collapseMenu: <PiArrowsInDuotone />,
    groupSingleMenu: <PiBookOpenUserDuotone />,
    groupCollapseMenu: <PiBookBookmarkDuotone />,
    groupMenu: <PiBagSimpleDuotone />,
    agentManagement: <LuArmchair />,
    cmWorking: <LuPhoneCall />,
    roleManagement: <LuUserCog />,
    config: <LuSettings />,
    knowledgeBase: <LuBookOpen />,
    recording: <LuAudioWaveform />,
    callHistory: <CallHistorySvg />
}

export default navigationIcon
