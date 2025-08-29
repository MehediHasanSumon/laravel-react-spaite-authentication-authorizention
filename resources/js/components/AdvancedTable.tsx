import React, { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, Filter, Search, X, ChevronDown, ChevronUp, Download, Printer, Plus, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface FilterOption {
    key: string;
    label: string;
    type: 'text' | 'select' | 'date' | 'boolean';
    options?: { value: string; label: string }[];
    placeholder?: string;
}

interface AdvancedTableProps<T> {
    data: T[];
    columns: {
        key: string;
        label: string;
        sortable?: boolean;
        render?: (item: T) => React.ReactNode;
    }[];
    filters: FilterOption[];
    currentFilters: Record<string, any>;
    onFiltersChange: (filters: Record<string, any>) => void;
    onSort: (field: string, direction: 'asc' | 'desc') => void;
    currentSort: { field: string; direction: 'asc' | 'desc' };
    pagination?: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    onPageChange: (page: number) => void;
    onPerPageChange: (perPage: number) => void;
    onAdd?: () => void;
    onDeleteSelected?: (items: T[]) => void;
    onExport?: () => void;
    onPrint?: () => void;
    addButtonText?: string;
    searchPlaceholder?: string;
    selectable?: boolean;
    selectedItems?: T[];
    onSelectionChange?: (items: T[]) => void;
    getItemId: (item: T) => string | number;
    filterStats?: Record<string, number>;
    title?: string;
}

export function AdvancedTable<T>({
    data,
    columns,
    filters,
    currentFilters,
    onFiltersChange,
    onSort,
    currentSort,
    pagination,
    onPageChange,
    onPerPageChange,
    onAdd,
    onDeleteSelected,
    onExport,
    onPrint,
    addButtonText = 'Add New',
    searchPlaceholder = 'Search...',
    selectable = false,
    selectedItems = [],
    onSelectionChange,
    getItemId,
    filterStats,
    title = 'Data'
}: AdvancedTableProps<T>) {
    const [searchValue, setSearchValue] = useState(currentFilters.search || '');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [dateFilters, setDateFilters] = useState<Record<string, Date | undefined>>({});

    // Debounced search effect
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchValue !== currentFilters.search) {
                // Only reset page to 1 if search value actually changed and is not empty
                const shouldResetPage = searchValue !== '' || currentFilters.search !== '';
                const newFilters = { 
                    ...currentFilters, 
                    search: searchValue, 
                    page: shouldResetPage ? 1 : (currentFilters.page || 1)
                };
                onFiltersChange(newFilters);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [searchValue, currentFilters.search, onFiltersChange, currentFilters]);

    const handleFilterChange = useCallback((key: string, value: any) => {
        // Only reset page to 1 for actual filter changes, not for pagination or when value hasn't changed
        const shouldResetPage = key !== 'page' && key !== 'perPage' && currentFilters[key] !== value && value !== '';
        const newPage = shouldResetPage ? 1 : (currentFilters.page || 1);
        onFiltersChange({ ...currentFilters, [key]: value, page: newPage });
    }, [currentFilters, onFiltersChange]);

    const handleDateFilterChange = useCallback((key: string, date: Date | undefined) => {
        setDateFilters(prev => ({ ...prev, [key]: date }));
        if (date) {
            handleFilterChange(key, format(date, 'yyyy-MM-dd'));
        } else {
            handleFilterChange(key, '');
        }
    }, [handleFilterChange]);

    const clearFilters = useCallback(() => {
        setSearchValue('');
        setDateFilters({});
        // Reset all filters to their default values but preserve current page
        const resetFilters: Record<string, any> = { page: currentFilters.page || 1 };
        filters.forEach(filter => {
            if (filter.type === 'select' || filter.type === 'boolean') {
                resetFilters[filter.key] = '';
            }
        });
        onFiltersChange(resetFilters);
    }, [onFiltersChange, filters, currentFilters.page]);

    const handleSort = useCallback((field: string) => {
        const direction = currentSort.field === field && currentSort.direction === 'asc' ? 'desc' : 'asc';
        onSort(field, direction);
    }, [currentSort, onSort]);

    const handleSelectAll = useCallback((checked: boolean) => {
        if (checked) {
            onSelectionChange?.(data);
        } else {
            onSelectionChange?.([]);
        }
    }, [data, onSelectionChange]);

    const handleSelectItem = useCallback((item: T, checked: boolean) => {
        if (checked) {
            onSelectionChange?.([...selectedItems, item]);
        } else {
            onSelectionChange?.(selectedItems.filter(selected => getItemId(selected) !== getItemId(item)));
        }
    }, [selectedItems, onSelectionChange, getItemId]);

    const isItemSelected = useCallback((item: T) => {
        return selectedItems.some(selected => getItemId(selected) === getItemId(item));
    }, [selectedItems, getItemId]);

    const renderFilterInput = (filter: FilterOption) => {
        switch (filter.type) {
            case 'select':
                return (
                    <Select
                        value={currentFilters[filter.key] || 'all'}
                        onValueChange={(value) => handleFilterChange(filter.key, value === 'all' ? '' : value)}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder={filter.placeholder || `Select ${filter.label}`} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All</SelectItem>
                            {filter.options?.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                );
            case 'date':
                return (
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                className={cn(
                                    "w-full justify-start text-left font-normal",
                                    !dateFilters[filter.key] && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {dateFilters[filter.key] ? (
                                    format(dateFilters[filter.key]!, "PPP")
                                ) : (
                                    <span>{filter.placeholder || "Pick a date"}</span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar
                                mode="single"
                                selected={dateFilters[filter.key]}
                                onSelect={(date) => handleDateFilterChange(filter.key, date)}
                                initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                );
            case 'boolean':
                return (
                    <Select
                        value={currentFilters[filter.key] || 'all'}
                        onValueChange={(value) => handleFilterChange(filter.key, value === 'all' ? '' : value)}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder={filter.placeholder || `Select ${filter.label}`} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All</SelectItem>
                            <SelectItem value="1">Yes</SelectItem>
                            <SelectItem value="0">No</SelectItem>
                        </SelectContent>
                    </Select>
                );
            default:
                return (
                    <Input
                        placeholder={filter.placeholder || `Enter ${filter.label}`}
                        value={currentFilters[filter.key] || ''}
                        onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                        className="w-full"
                    />
                );
        }
    };

    const renderCell = (item: T, column: typeof columns[0]) => {
        if (column.render) {
            return column.render(item);
        }
        
        const value = (item as any)[column.key];
        if (value === null || value === undefined) {
            return <span className="text-muted-foreground">-</span>;
        }
        
        return String(value);
    };

    return (
        <div className="space-y-4">
            {/* Header with actions and search */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-1 items-center space-x-2">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder={searchPlaceholder}
                            value={searchValue}
                            onChange={(e) => setSearchValue(e.target.value)}
                            className="pl-8"
                        />
                    </div>
                    
                    <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                        <PopoverTrigger asChild>
                            <Button variant="outline" size="sm">
                                <Filter className="mr-2 h-4 w-4" />
                                Filters
                                {Object.keys(currentFilters).filter(key => 
                                    key !== 'page' && 
                                    key !== 'perPage' && 
                                    currentFilters[key] && 
                                    currentFilters[key] !== ''
                                ).length > 0 && (
                                    <Badge variant="secondary" className="ml-2">
                                        {Object.keys(currentFilters).filter(key => 
                                            key !== 'page' && 
                                            key !== 'perPage' && 
                                            currentFilters[key] && 
                                            currentFilters[key] !== ''
                                        ).length}
                                    </Badge>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80 p-4" align="start">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h4 className="font-medium">Advanced Filters</h4>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={clearFilters}
                                        className="h-6 px-2"
                                    >
                                        <X className="h-3 w-3 mr-1" />
                                        Clear
                                    </Button>
                                </div>
                                
                                <div className="space-y-3">
                                    {filters.map((filter) => (
                                        <div key={filter.key} className="space-y-2">
                                            <label className="text-sm font-medium">{filter.label}</label>
                                            {renderFilterInput(filter)}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </PopoverContent>
                    </Popover>
                </div>

                <div className="flex items-center space-x-2">
                    {onExport && (
                        <Button variant="outline" size="sm" onClick={onExport}>
                            <Download className="mr-2 h-4 w-4" />
                            Export
                        </Button>
                    )}
                    {onPrint && (
                        <Button variant="outline" size="sm" onClick={onPrint}>
                            <Printer className="mr-2 h-4 w-4" />
                            Print
                        </Button>
                    )}
                    {onAdd && (
                        <Button onClick={onAdd}>
                            <Plus className="mr-2 h-4 w-4" />
                            {addButtonText}
                        </Button>
                    )}
                </div>
            </div>

            {/* Filter Statistics */}
            {filterStats && (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                    {Object.entries(filterStats).map(([key, value]) => (
                        <Card key={key}>
                            <CardContent className="p-4">
                                <div className="text-2xl font-bold">{value}</div>
                                <div className="text-xs text-muted-foreground capitalize">
                                    {key.replace(/([A-Z])/g, ' $1').trim()}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Table */}
            <Card>
                <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                        <CardTitle>{title}</CardTitle>
                        {selectable && selectedItems.length > 0 && (
                            <div className="flex items-center space-x-2">
                                <span className="text-sm text-muted-foreground">
                                    {selectedItems.length} selected
                                </span>
                                {onDeleteSelected && (
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => onDeleteSelected(selectedItems)}
                                    >
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Delete Selected
                                    </Button>
                                )}
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    {selectable && (
                                        <TableHead className="w-12">
                                            <Checkbox
                                                checked={selectedItems.length === data.length && data.length > 0}
                                                onCheckedChange={handleSelectAll}
                                                aria-label="Select all"
                                            />
                                        </TableHead>
                                    )}
                                    {columns.map((column) => (
                                        <TableHead key={column.key} className={column.sortable ? "cursor-pointer" : ""} onClick={() => column.sortable && handleSort(column.key)}>
                                            <span>{column.label}</span>
                                        </TableHead>
                                    ))}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={columns.length + (selectable ? 1 : 0)} className="text-center py-8 text-muted-foreground">
                                            No data found
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    data.map((item) => (
                                        <TableRow key={getItemId(item)}>
                                            {selectable && (
                                                <TableCell>
                                                    <Checkbox
                                                        checked={isItemSelected(item)}
                                                        onCheckedChange={(checked) => handleSelectItem(item, checked as boolean)}
                                                        aria-label="Select row"
                                                    />
                                                </TableCell>
                                            )}
                                            {columns.map((column) => (
                                                <TableCell key={column.key}>
                                                    {renderCell(item, column)}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* Pagination */}
            {pagination && (
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
                    <div className="flex items-center space-x-2">
                        <span className="text-sm text-muted-foreground">
                            Showing {pagination.from} to {pagination.to} of {pagination.total} results
                        </span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                        <Select
                            value={String(pagination.per_page)}
                            onValueChange={(value) => onPerPageChange(Number(value))}
                        >
                            <SelectTrigger className="w-20">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {[5, 10, 20, 50, 100].map((size) => (
                                    <SelectItem key={size} value={String(size)}>
                                        {size}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        
                        <div className="flex items-center space-x-1">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => onPageChange(pagination.current_page - 1)}
                                disabled={pagination.current_page <= 1}
                            >
                                Previous
                            </Button>
                            
                            <div className="flex items-center space-x-1">
                                {Array.from({ length: Math.min(5, pagination.last_page) }, (_, i) => {
                                    const page = Math.max(1, Math.min(pagination.last_page - 4, pagination.current_page - 2)) + i;
                                    if (page > pagination.last_page) return null;
                                    
                                    return (
                                        <Button
                                            key={page}
                                            variant={page === pagination.current_page ? "default" : "outline"}
                                            size="sm"
                                            onClick={() => onPageChange(page)}
                                            className="w-8 h-8 p-0"
                                        >
                                            {page}
                                        </Button>
                                    );
                                })}
                            </div>
                            
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => onPageChange(pagination.current_page + 1)}
                                disabled={pagination.current_page >= pagination.last_page}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
