import { Search } from "lucide-react"

import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/shared/components/ui/input-group"
import { InputFilterProps } from "../types/appointments-types"
import { useEffect, useState } from "react"

export function SearchFilter({ value, onChange, delay = 500 }: InputFilterProps) {
    const [text, setText] = useState(value);
    useEffect(() => {
        setText(value);
    }, [value]);

    useEffect(() => {

        if (!text) {
            onChange("");
            return;
        }

        const timer = setTimeout(() => {
            onChange(text);
        }, delay);

        return () => clearTimeout(timer);

    }, [text, delay, onChange])

    return (
        <InputGroup className="max-w-62.5">
            <InputGroupInput placeholder="Search name or phone" value={text} onChange={(e) => setText(e.target.value)} />
            <InputGroupAddon>
                <Search />
            </InputGroupAddon>
        </InputGroup>
    )
}
