import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FormField } from '@/types/form-types';
import { ReusableForm } from './form';

interface AddEditDialogProps<T> {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    formController: FormField[];
    onSubmit: (data: T) => void;
    submitText: string;
    currentItem?: any;
}

export function AddEditDialog<T>({
    isOpen,
    onOpenChange,
    title,
    description,
    formController,
    onSubmit,
    submitText,
    currentItem,
}: AddEditDialogProps<T>) {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                <ReusableForm controller={formController as any} onSubmit={onSubmit} submitText={submitText} initialData={currentItem} />
            </DialogContent>
        </Dialog>
    );
}
