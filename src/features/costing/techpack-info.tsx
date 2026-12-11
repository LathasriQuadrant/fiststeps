import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function TechPackInfo() {
  return (
    <div className="flex justify-end mb-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="About tech pack analysis" title="About tech pack analysis">
            <Info size={16} />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="text-sm max-w-[calc(100vw-2rem)]">
          Analyse the tech pack to fill in the costing details and products. Anything the analysis misses can be entered or added afterwards.
        </PopoverContent>
      </Popover>
    </div>
  );
}