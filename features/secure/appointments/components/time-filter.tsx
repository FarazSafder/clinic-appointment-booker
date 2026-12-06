"use client";

import { Button } from "@/shared/components/ui/button";
import { Calendar } from "@/shared/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

export default function TimeFilter({ date, setDate }: { date: Date, setDate: (value: Date) => void }) {

    return (
        <Popover>
            <PopoverTrigger
                render={
                    <Button
                        id="appointment-date"
                        type="button"
                        variant="outline"
                        data-empty={!date}
                        className="h-10 w-full justify-between rounded-lg border-slate-200 bg-white text-left font-normal data-[empty=true]:text-slate-400"
                    >
                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                        <CalendarIcon className="size-4 text-slate-500" aria-hidden="true" />
                    </Button>
                }
            />
            <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(selectedDate) => {
                        if (selectedDate) setDate(selectedDate);
                    }}
                    defaultMonth={date}
                    disabled={{ before: new Date(new Date().setHours(0, 0, 0, 0)) }}
                />
            </PopoverContent>
        </Popover>
    );
}