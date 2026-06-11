import React, { useState } from 'react';
import { Button } from '@/components/chat/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/shadcn/dropdown-menu';
import { ChevronDown, Circle } from 'lucide-react';
import { chatSocketService } from '@/services/ChatSocketService';
import useTranslation from '@/utils/hooks/useTranslation';

type Status = 'online' | 'away' | 'busy' | 'offline';

interface StatusSelectorProps {
  currentStatus?: Status;
  onStatusChange?: (status: Status) => void;
}

const StatusSelector: React.FC<StatusSelectorProps> = ({ 
  currentStatus = 'online', 
  onStatusChange 
}) => {
  const { t } = useTranslation();
  const [status, setStatus] = useState<Status>(currentStatus);

  const statusConfig = {
    online: {
      label: t('chat.status.online') || 'Online',
      color: 'text-green-500',
      bgColor: 'bg-green-500'
    },
    away: {
      label: t('chat.status.away') || 'Away',
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500'
    },
    busy: {
      label: t('chat.status.busy') || 'Busy',
      color: 'text-red-500',
      bgColor: 'bg-red-500'
    },
    offline: {
      label: t('chat.status.offline') || 'Offline',
      color: 'text-gray-400',
      bgColor: 'bg-gray-400'
    }
  };

  const handleStatusChange = (newStatus: Status) => {
    setStatus(newStatus);
    
    // Send presence update through socket
    chatSocketService.sendPresenceUpdate(newStatus);
    
    // Notify parent component
    onStatusChange?.(newStatus);
    
    console.log('Status changed to:', newStatus);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="h-8 flex items-center gap-2 text-white hover:bg-blue-700"
        >
          <Circle 
            size={8} 
            className={`${statusConfig[status].bgColor} rounded-full`} 
            fill="currentColor"
          />
          <span className="text-xs">{statusConfig[status].label}</span>
          <ChevronDown size={12} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-32">
        {(Object.keys(statusConfig) as Status[]).map((statusOption) => (
          <DropdownMenuItem
            key={statusOption}
            onClick={() => handleStatusChange(statusOption)}
            className="flex items-center gap-2 cursor-pointer"
          >
            <Circle 
              size={8} 
              className={`${statusConfig[statusOption].bgColor} rounded-full`} 
              fill="currentColor"
            />
            <span className="text-sm">{statusConfig[statusOption].label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default StatusSelector;
