"use client";

import { AlertTriangle } from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";

interface ConfirmDeleteDialogProps {
    open: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    isPending?: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export function ConfirmDeleteDialog({
    open,
    title,
    description,
    confirmLabel = "Delete",
    isPending = false,
    onClose,
    onConfirm,
}: ConfirmDeleteDialogProps) {
    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                if (!nextOpen && !isPending) {
                    onClose();
                }
            }}
        >
            <DialogContent className="overflow-hidden border-0 p-0 shadow-2xl shadow-slate-950/20 sm:max-w-md">
                <DialogHeader className="px-6 pt-5 pb-4">
                    <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
                            <AlertTriangle className="size-5" aria-hidden="true" />
                        </div>
                        <div>
                            <DialogTitle className="text-base font-semibold text-slate-900">
                                {title}
                            </DialogTitle>
                            <p className="mt-1 text-sm text-slate-500">
                                {description}
                            </p>
                        </div>
                    </div>
                </DialogHeader>

                <DialogFooter className="border-t border-slate-100 bg-slate-50/80 mx-2 my-2">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={isPending}
                        className="rounded-lg cursor-pointer"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        disabled={isPending}
                        className="rounded-lg cursor-pointer"
                        onClick={onConfirm}
                    >
                        {isPending ? "Deleting…" : confirmLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
