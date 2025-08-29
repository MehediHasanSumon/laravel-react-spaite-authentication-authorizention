import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ReactNode } from 'react';

interface ViewDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    children: ReactNode;
    onClose: () => void;
    onPrint?: () => void;
    onDownload?: () => void;
    onDelete?: () => void;
    isDeleting?: boolean;
    showActions?: boolean;
}

export function ViewDialog({
    isOpen,
    onOpenChange,
    title,
    description,
    children,
    onClose,
    onPrint,
    onDownload,
    onDelete,
    isDeleting = false,
    showActions = true,
}: ViewDialogProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>

                {children}

                <DialogFooter>
                    <div className="flex w-full justify-between">
                        <Button variant="outline" onClick={onClose}>
                            Close
                        </Button>

                        {showActions && (
                            <div className="space-x-2">
                                {onPrint && (
                                    <Button variant="outline" onClick={onPrint}>
                                        Print
                                    </Button>
                                )}

                                {onDownload && (
                                    <Button variant="outline" onClick={onDownload}>
                                        Download
                                    </Button>
                                )}

                                {onDelete && (
                                    <Button variant="destructive" onClick={onDelete} disabled={isDeleting}>
                                        {isDeleting ? 'Deleting...' : 'Delete'}
                                    </Button>
                                )}
                            </div>
                        )}
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
