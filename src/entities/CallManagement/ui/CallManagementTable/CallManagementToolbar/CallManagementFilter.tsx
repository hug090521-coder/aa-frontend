import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/popover";
import { LuSettings, LuSlidersHorizontal } from "react-icons/lu";

function CallManagementFilter() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <div className="flex items-center w-32 h-8 border rounded-md bg-white hover:cursor-pointer">
          <div className="h-full flex items-center flex-grow gap-1 px-4 hover:bg-gray-50 transition-all">
            <div className="">
              <LuSlidersHorizontal />
            </div>
            <p className="text-dark-text-primary text-[13px]">Bộ lọc</p>
          </div>
          <div className="center h-full w-8 border-l hover:bg-gray-50 transition-all">
            <LuSettings className="w-4 h-4" />
          </div>
        </div>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <div className="">Filter</div>
      </PopoverContent>
    </Popover>
  );
}

export default CallManagementFilter;
