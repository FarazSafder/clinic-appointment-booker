import { Button } from "@/shared/components/ui/button";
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
        <div className={cn("flex flex-wrap gap-1", className)}>
            {options.map((item) => {
                const active = value === item.value;
                return (
                    <Button
                        key={item.value}
                        type="button"
                        variant={active ? "default" : "outline"}
                        onClick={() => onChange(item.value)}
                        className="flex gap-2 cursor-pointer"
                    >
                        {item.label}
                        {item.count !== undefined && (
                            <span
                                className={cn(
                                    "rounded-full px-1.75 py-0.5 text-xs font-semibold",
                                    active
                                        ? "bg-white/20 text-white"
                                        : "bg-slate-100 text-slate-600"
                                )}
                            >
                                {item.count}
                            </span>
                        )}
                    </Button>
                );
            })}
        </div>
    );
}
