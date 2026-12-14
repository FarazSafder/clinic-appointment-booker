"use client";

import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { cn } from "cn";

export interface StatusFilterOption<T extends string = string> {
    label: string;
    value: T;
    count?: number;
}

export interface StatusFilterProps<T extends string = string> {
    value: T;
    options: readonly StatusFilterOption<T>[];
    onChange: (value: T) => void;
    className?: string;
}

export function StatusFilter<T extends string>({
    value,
    options,
    onChange,
    className,
}: StatusFilterProps<T>) {
    return (
        <Tabs
            value={value}
            onValueChange={(nextValue) => onChange(nextValue as T)}
            className={cn("w-fit", className)}
        >
            <TabsList className="group-data-horizontal/tabs:h-11 bg-slate-100/90 p-1">
                {options.map((item) => (
                    <TabsTrigger
                        key={item.value}
                        value={item.value}
                        className="px-3.5 py-1.5 text-sm cursor-pointer data-active:bg-white data-active:font-semibold data-active:text-slate-900"
                    >
                        {item.label}
                        {item.count !== undefined && (
                            <span className="ml-1">({item.count})</span>
                        )}
                    </TabsTrigger>
                ))}
            </TabsList>
        </Tabs>
    );
}
