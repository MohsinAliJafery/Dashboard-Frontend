import React, { ReactNode } from "react";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { TooltipArrow } from "@radix-ui/react-tooltip";

interface AppTooltipProps {
  content: string | ReactNode;
  children: React.ReactElement;
  disabled?: boolean; // optional if you want
}

const AppTooltip: React.FC<AppTooltipProps> = ({ content, children, disabled }) => {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {children}
      </TooltipTrigger>

      {!disabled && (
        <TooltipContent
          side="bottom"
          sideOffset={8}
          className="bg-orange-500 text-white border-none rounded-xl px-3 py-2 shadow-lg"
        >
          {content}
          <TooltipArrow className="fill-orange-500" />
        </TooltipContent>
      )}
    </Tooltip>
  );
};

export default AppTooltip;
