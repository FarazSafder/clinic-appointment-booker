"use client"

import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/shared/components/ui/pagination";

type TablePaginationProps = {
    totalPages: number;
    currentPage: number;
    onPageChange: (page: number) => void;
};

export default function TablePagination({ totalPages, currentPage, onPageChange }: TablePaginationProps) {
    return (<>
        <Pagination>
            <PaginationContent>
                <PaginationItem className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}>
                    <PaginationPrevious href={`?page=${currentPage - 1}`} onClick={(e) => { e.preventDefault(); onPageChange(currentPage - 1) }} />
                </PaginationItem>
                {currentPage > 1 ? <PaginationItem>
                    <PaginationLink href={`?page=${currentPage - 1}`} onClick={(e) => { e.preventDefault(); onPageChange(currentPage - 1) }}>{currentPage - 1}</PaginationLink>
                </PaginationItem> : ``}

                <PaginationItem>
                    <PaginationLink href="#" isActive>
                        {currentPage}
                    </PaginationLink>
                </PaginationItem>
                {currentPage < totalPages ? <PaginationItem>
                    <PaginationLink href={`?page=${currentPage + 1}`} onClick={(e) => { e.preventDefault(); onPageChange(currentPage + 1) }}>{currentPage + 1}</PaginationLink>
                </PaginationItem> : ``}
                {currentPage < totalPages - 1 && <PaginationItem>
                    <PaginationEllipsis />
                </PaginationItem>}
                <PaginationItem className={currentPage >= totalPages ? 'pointer-events-none opacity-50' : ''}>
                    <PaginationNext href={`?page=${currentPage + 1}`} onClick={(e) => { e.preventDefault(); onPageChange(currentPage + 1) }} />
                </PaginationItem>
            </PaginationContent>
        </Pagination>
    </>
    );
}
