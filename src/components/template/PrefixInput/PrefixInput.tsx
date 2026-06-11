import { Input } from "@/components/shadcn/input";
import { cn } from "@/lib/utils";
import React from "react";

interface PrefixInputProps extends React.ComponentProps<"input"> {
  prefixIcon?: React.ReactNode;
}

const PrefixInput = React.forwardRef<HTMLInputElement, PrefixInputProps>(
  ({ prefixIcon, className, type, ...props }, ref) => {
    return (
      <div className="flex items-center px-3 border border-[#E4E4E7] rounded-md flex-1">
        {prefixIcon}
        <Input
          ref={ref}
          type={type}
          className={cn(
            "border-none shadow-none focus-visible:ring-0 focus:ring-0 focus:border-none focus-visible:border-none pr-0",
            className
          )}
          {...props}
        />
      </div>
    );
  }
);
export default PrefixInput;
