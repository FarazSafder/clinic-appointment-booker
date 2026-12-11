'use client'

import TablePagination from "@/shared/components/custom/pagination";
import { Field, FieldLabel } from "@/shared/components/ui/field";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/shared/components/ui/select";

interface TableFooterProps {
    currentPage: number;
    totalPages?: number;
    totalRecords?: number;
    currentCount?: number;
    rowsPerPage: number;
    itemLabel?: string;
    pageSizeOptions?: number[];
    onPageChange: (page: number) => void;
    onRowsPerPageChange: (rows: number) => void;
}

export function TableFooter({
    currentPage,
    totalPages = 1,
    totalRecords = 0,
    currentCount = 0,
    rowsPerPage,
    itemLabel = "items",
    pageSizeOptions = [10, 25, 50, 100],
    onPageChange,
    onRowsPerPageChange,
}: TableFooterProps) {
    const start = totalRecords > 0 ? (currentPage - 1) * rowsPerPage + 1 : 0;
    const end = totalRecords > 0 ? (currentPage - 1) * rowsPerPage + currentCount : 0;

    return (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t p-4">
            <div className="text-[13px] text-[rgb(91,101,119)]">
                {totalRecords > 0
                    ? `Showing ${start}–${end} of ${totalRecords} ${itemLabel}`
                    : `Showing 0 of 0 ${itemLabel}`}
            </div>

            <div className="flex items-center gap-3">
                <Field orientation="horizontal" className="w-fit min-w-50">
                    <FieldLabel htmlFor="select-rows-per-page">Rows per page</FieldLabel>
                    <Select
                        value={String(rowsPerPage)}
                        onValueChange={(value) => {
                            onRowsPerPageChange(Number(value));
                            onPageChange(1);
                        }}
                    >
                        <SelectTrigger className="w-20" id="select-rows-per-page">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent align="start">
                            <SelectGroup>
                                {pageSizeOptions.map((size) => (
                                    <SelectItem key={size} value={String(size)}>
                                        {size}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </Field>

                <TablePagination
                    totalPages={Math.max(1, totalPages)}
                    currentPage={currentPage}
                    onPageChange={onPageChange}
                />
            </div>
        </div>
    );
}
