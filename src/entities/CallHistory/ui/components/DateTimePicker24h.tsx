import * as React from "react";
import { format } from "date-fns";

import { cn } from "@/lib/utils";
import { Button } from "@/components/shadcn/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/popover";
import { ScrollArea, ScrollBar } from "@/components/shadcn/scroll-area";
import { CalendarIcon, CircleX } from "lucide-react";
import { Calendar } from "@/components/shadcn/calendar";

interface DateTimePicker24hProps {
  date: Date | undefined;
  onChange: React.Dispatch<React.SetStateAction<Date | undefined>>;
  minDate?: Date;
  maxDate?: Date;
  type?: "from" | "to";
}

export function DateTimePicker24h({
  date,
  onChange,
  minDate,
  maxDate,
  type,
}: DateTimePicker24hProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      if (type === "to") {
        selectedDate.setHours(23, 59, 59);
      }
      onChange(selectedDate);
    }
  };

  const handleTimeChange = (
    type: "hour" | "minute" | "second",
    value: string
  ) => {
    if (date) {
      const newDate = new Date(date);
      if (type === "hour") {
        newDate.setHours(parseInt(value));
      } else if (type === "minute") {
        newDate.setMinutes(parseInt(value));
      } else if (type === "second") {
        newDate.setSeconds(parseInt(value));
      }
      onChange(newDate);
    }
  };
  const handleClear = () => onChange(undefined);
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !date && "text-[#71717A]"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          <div className="flex items-center justify-between w-full">
            {date ? (
              format(date, "yyyy/MM/dd HH:mm")
            ) : (
              <span>YYYY/MM/DD hh:mm</span>
            )}
            {date && (
              <button
                className="aspect-square p-1"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClear();
                }}
              >
                <CircleX size={16} />
              </button>
            )}
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <div className="sm:flex">
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleDateSelect}
            disabled={(date) => {
              if (minDate) {
                const start = new Date(
                  minDate.getFullYear(),
                  minDate.getMonth(),
                  minDate.getDate()
                );
                if (date < start) return true;
              }
              if (maxDate) {
                const end = new Date(
                  maxDate.getFullYear(),
                  maxDate.getMonth(),
                  maxDate.getDate()
                );
                if (date > end) return true;
              }
              return false;
            }}
          />
          <div className="flex flex-col sm:flex-row sm:h-[300px] divide-y sm:divide-y-0 sm:divide-x">
            <ScrollArea className="w-64 sm:w-auto">
              <div className="flex sm:flex-col p-2">
                {hours.map((hour) => (
                  <Button
                    key={hour}
                    size="icon"
                    variant={
                      date && date.getHours() === hour ? "default" : "ghost"
                    }
                    className="sm:w-full shrink-0 aspect-square"
                    onClick={() => handleTimeChange("hour", hour.toString())}
                  >
                    {hour}
                  </Button>
                ))}
              </div>
              <ScrollBar orientation="horizontal" className="sm:hidden" />
            </ScrollArea>
            <ScrollArea className="w-64 sm:w-auto">
              <div className="flex sm:flex-col p-2">
                {Array.from({ length: 60 }, (_, i) => i).map((minute) => (
                  <Button
                    key={minute}
                    size="icon"
                    variant={
                      date && date.getMinutes() === minute ? "default" : "ghost"
                    }
                    className="sm:w-full shrink-0 aspect-square"
                    onClick={() =>
                      handleTimeChange("minute", minute.toString())
                    }
                  >
                    {minute.toString().padStart(2, "0")}
                  </Button>
                ))}
              </div>
              <ScrollBar orientation="horizontal" className="sm:hidden" />
            </ScrollArea>
            {/* <ScrollArea className="w-64 sm:w-auto">
              <div className="flex sm:flex-col p-2">
                {Array.from({ length: 60 }, (_, i) => i).map((second) => (
                  <Button
                    key={second}
                    size="icon"
                    variant={
                      date && date.getSeconds() === second ? "default" : "ghost"
                    }
                    className="sm:w-full shrink-0 aspect-square"
                    onClick={() =>
                      handleTimeChange("second", second.toString())
                    }
                  >
                    {second.toString().padStart(2, "0")}
                  </Button>
                ))}
              </div>
              <ScrollBar orientation="horizontal" className="sm:hidden" />
            </ScrollArea> */}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
