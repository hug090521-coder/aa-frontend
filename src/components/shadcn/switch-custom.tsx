"use client";

import * as React from "react";
import * as SwitchPrimitives from "@radix-ui/react-switch";

import { cn } from "@/lib/utils";

const Switch = React.forwardRef<
    React.ElementRef<typeof SwitchPrimitives.Root>,
    React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root> & {
        checkedIcon: React.ReactElement;   // added the types along with other types
        uncheckedIcon: React.ReactElement;
        menuIcon: React.ReactElement;
    }
>(({ className, checkedIcon, uncheckedIcon, menuIcon, checked, ...props }, ref) => (   // here we have added checkedIcon and uncheckedIcon as props
    <SwitchPrimitives.Root
        className={cn(
            "relative peer inline-flex h-7 w-[3.25rem] shrink-0 cursor-pointer items-center rounded-sm border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input",
            className
        )}
        {...props}
        ref={ref}
    >
        <div className="absolute left-0">
            {checked && checkedIcon}
        </div>
        <SwitchPrimitives.Thumb
            // className={cn(
            //     "pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-[26px] data-[state=unchecked]:translate-x-0.5"
            // )}
            className={cn(
                "pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform ",
                checked && "translate-x-[26px]",
                !checked && "translate-x-0.5",
            )}
        >
            {menuIcon}
        </SwitchPrimitives.Thumb>
        <div className="absolute right-1">
            {!checked && uncheckedIcon}
        </div>
    </SwitchPrimitives.Root>
));
Switch.displayName = SwitchPrimitives.Root.displayName;

export { Switch };