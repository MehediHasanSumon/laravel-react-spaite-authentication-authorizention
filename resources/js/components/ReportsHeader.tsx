import { Download, FileText, Printer, SquarePen } from 'lucide-react';
import React from 'react';
import { Button } from './ui/button';

interface ReportsHeaderProps {
    title?: string;
    onEdit?: () => void;
    onDownloadPDF?: () => void;
    onDownloadExcel?: () => void;
    onPrint?: () => void;
    showEdit?: boolean;
    showPDF?: boolean;
    showExcel?: boolean;
    showPrint?: boolean;
}

const ReportsHeader: React.FC<ReportsHeaderProps> = ({
    title = 'Reports',
    onEdit,
    onDownloadPDF,
    onDownloadExcel,
    onPrint,
    showEdit = true,
    showPDF = true,
    showExcel = true,
    showPrint = true,
}) => {
    return (
        <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold">{title}</h1>
            <div className="flex gap-2">
                {showEdit && (
                    <Button variant="outline" size="sm" onClick={onEdit}>
                        <SquarePen className="h-4 w-4" />
                        Edit
                    </Button>
                )}
                {showPDF && (
                    <Button variant="outline" size="sm" onClick={onDownloadPDF}>
                        <FileText className="h-4 w-4" />
                        PDF
                    </Button>
                )}
                {showExcel && (
                    <Button variant="outline" size="sm" onClick={onDownloadExcel}>
                        <Download className="h-4 w-4" />
                        Excel
                    </Button>
                )}
                {showPrint && (
                    <Button variant="outline" size="sm" onClick={onPrint}>
                        <Printer className="h-4 w-4" />
                        Print
                    </Button>
                )}
            </div>
        </div>
    );
};

export default ReportsHeader;
