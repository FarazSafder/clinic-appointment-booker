
import { Button } from "@/shared/components/ui/button";
import { StatusFilterProps } from "../types/appointments-types";
import { statusFilters } from "../constants/appointment-constant";


export function StatusFilter({ value, onChange }: StatusFilterProps) {


    return (
        <div className="flex gap-1">
            {statusFilters.map((item) => (
                <Button
                    key={item.value}
                    variant={value === item.value ? "default" : "outline"}
                    onClick={() => onChange(item.value)}
                    className="flex gap-2"
                >
                    {item.label}
                    {/* <span className={cn("text-3 bold px-1.75 py-0.5 rounded-[50%]", value === item.value ? "text-white bg-[rgba(255,255,255,0.22)]" : "text-[rgb(51,65,85)] bg-[rgb(238,242,247)]")}>{data.length}</span> */}
                </Button>
            ))}
        </div>
    );
}
