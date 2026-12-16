"use client"
import { Search } from "lucide-react"

import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/shared/components/ui/input-group"
import { memo, useEffect, useState } from "react"

interface SearchFilterProps {
    value: string
    onChange: (value: string) => void;
    delay?: number
}

export const SearchFilter = memo(function SearchFilter({ value, onChange, delay = 500 }: SearchFilterProps) {
    const [text, setText] = useState(value);
    const [prevValue, setPrevValue] = useState(value);

    if (value !== prevValue) {
        setPrevValue(value);
        setText(value);
    }

    useEffect(() => {
        if (text === value) return;

        if (!text) {
            onChange("");
            return;
        }

        const timer = setTimeout(() => {
            onChange(text);
        }, delay);

        return () => clearTimeout(timer);

    }, [text, value, delay, onChange])

    return (
        <InputGroup className="max-w-62.5">
            <InputGroupInput placeholder="Search name or phone" value={text} onChange={(e) => setText(e.target.value)} />
            <InputGroupAddon>
                <Search />
            </InputGroupAddon>
        </InputGroup>
    )
})
