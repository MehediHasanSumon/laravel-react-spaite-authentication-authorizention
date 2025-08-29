import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { ReactNode, useState } from 'react';

type InputType =
    | 'text'
    | 'email'
    | 'password'
    | 'number'
    | 'tel'
    | 'url'
    | 'date'
    | 'time'
    | 'datetime-local'
    | 'month'
    | 'week'
    | 'search'
    | 'color'
    | 'file'
    | 'hidden'
    | 'checkbox'
    | 'radio'
    | 'select'
    | 'textarea';

type FormFieldBase = {
    name: string;
    title: string;
    type: InputType;
    placeholder?: string;
    required?: boolean;
    autoComplete?: string;
    autoFocus?: boolean;
    tabIndex?: number;
    disabled?: boolean;
    className?: string;
    labelClassName?: string;
    inputClassName?: string;
    validation?: {
        pattern?: {
            value: RegExp;
            message: string;
        };
        minLength?: {
            value: number;
            message: string;
        };
        maxLength?: {
            value: number;
            message: string;
        };
        custom?: (value: any) => string | null;
    };
};

type TextField = FormFieldBase & {
    type: Exclude<InputType, 'checkbox' | 'radio' | 'select' | 'textarea'>;
    value?: string;
};

type CheckboxField = FormFieldBase & {
    type: 'checkbox';
    checked?: boolean;
    value?: string;
};

type RadioField = FormFieldBase & {
    type: 'radio';
    options: { value: string; label: string }[];
    value?: string;
};

type SelectField = FormFieldBase & {
    type: 'select';
    options: { value: string; label: string }[];
    multiple?: boolean;
    value?: string | string[];
};

type TextareaField = FormFieldBase & {
    type: 'textarea';
    rows?: number;
    cols?: number;
    value?: string;
};

type FormField = TextField | CheckboxField | RadioField | SelectField | TextareaField;

type FormController = FormField[];

interface ReusableFormProps<T extends Record<string, any>> {
    controller: FormController;
    onSubmit: (data: T) => void;
    submitText?: string;
    initialData?: T;
    children?: ReactNode;
    className?: string;
    formClassName?: string;
    serverErrors?: Record<string, string>; // For server-side validation errors
}

export function ReusableForm<T extends Record<string, any>>({
    controller,
    onSubmit,
    submitText = 'Submit',
    initialData,
    children,
    className = '',
    formClassName = '',
    serverErrors,
}: ReusableFormProps<T>) {
    const { data, setData, errors, processing } = useForm<T>({
        ...(initialData || {}),
        ...controller.reduce(
            (acc, field) => {
                if (field.type === 'checkbox' && initialData?.[field.name] === undefined) {
                    acc[field.name] = false;
                } else if (field.type === 'select' && field.multiple && initialData?.[field.name] === undefined) {
                    acc[field.name] = [];
                } else if (initialData?.[field.name] === undefined) {
                    acc[field.name] = '';
                }
                return acc;
            },
            {} as Record<string, any>,
        ),
    } as T);

    const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

    const validateField = (field: FormField, value: any): string | null => {
        if (field.required && !value) {
            return `${field.title} is required`;
        }

        if (!field.validation) return null;

        if (field.validation.pattern && typeof value === 'string' && !field.validation.pattern.value.test(value)) {
            return field.validation.pattern.message;
        }

        if (field.validation.minLength && typeof value === 'string' && value.length < field.validation.minLength.value) {
            return field.validation.minLength.message;
        }

        if (field.validation.maxLength && typeof value === 'string' && value.length > field.validation.maxLength.value) {
            return field.validation.maxLength.message;
        }

        if (field.validation.custom) {
            return field.validation.custom(value);
        }

        return null;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const newErrors: Record<string, string> = {};
        let isValid = true;

        controller.forEach((field) => {
            const error = validateField(field, data[field.name as keyof T]);
            if (error) {
                newErrors[field.name] = error;
                isValid = false;
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setClientErrors(newErrors);
            return;
        }

        onSubmit(data);
    };

    const handleChange = (field: FormField, value: any) => {
        setData(field.name as keyof T, value);
        if (clientErrors[field.name]) {
            const error = validateField(field, value);
            if (!error) {
                const { [field.name]: _removed, ...rest } = clientErrors;
                setClientErrors(rest);
            }
        }
    };

    const getError = (fieldName: string): string | undefined => {
        return clientErrors[fieldName] || serverErrors?.[fieldName] || (errors as any)[fieldName];
    };

    const renderField = (field: FormField) => {
        const error = getError(field.name);
        const isInvalid = !!error;

        const commonInputProps = {
            id: field.name,
            disabled: field.disabled,
            className: cn(field.inputClassName, isInvalid ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''),
        };

        switch (field.type) {
            case 'checkbox':
                return (
                    <div className="flex items-center gap-2">
                        <input
                            {...commonInputProps}
                            type="checkbox"
                            checked={data[field.name] as boolean}
                            onChange={(e) => handleChange(field, e.target.checked)}
                        />
                        <Label htmlFor={field.name} className={field.labelClassName}>
                            {field.title}
                        </Label>
                    </div>
                );

            case 'radio':
                return (
                    <div className="grid gap-2">
                        <Label className={field.labelClassName}>{field.title}</Label>
                        <div className="flex flex-col gap-2">
                            {field.options.map((option) => (
                                <div key={option.value} className="flex items-center gap-2">
                                    <input
                                        {...commonInputProps}
                                        id={`${field.name}-${option.value}`}
                                        type="radio"
                                        name={field.name}
                                        value={option.value}
                                        checked={data[field.name] === option.value}
                                        onChange={(e) => handleChange(field, e.target.value)}
                                    />
                                    <Label htmlFor={`${field.name}-${option.value}`}>{option.label}</Label>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case 'select':
                return (
                    <div className="grid gap-2">
                        <Label htmlFor={field.name} className={field.labelClassName}>
                            {field.title}
                        </Label>
                        <select
                            {...commonInputProps}
                            value={data[field.name] as string | string[]}
                            onChange={(e) => {
                                const value = field.multiple ? Array.from(e.target.selectedOptions).map((option) => option.value) : e.target.value;
                                handleChange(field, value);
                            }}
                            multiple={field.multiple}
                        >
                            {field.options.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>
                );

            case 'textarea':
                return (
                    <div className="grid gap-2">
                        <Label htmlFor={field.name} className={field.labelClassName}>
                            {field.title}
                        </Label>
                        <textarea
                            {...commonInputProps}
                            value={data[field.name] as string}
                            onChange={(e) => handleChange(field, e.target.value)}
                            placeholder={field.placeholder}
                            rows={field.rows}
                            cols={field.cols}
                        />
                    </div>
                );

            default:
                return (
                    <div className="grid gap-2">
                        <Label htmlFor={field.name} className={field.labelClassName}>
                            {field.title}
                        </Label>
                        <Input
                            {...commonInputProps}
                            type={field.type}
                            required={field.required}
                            autoFocus={field.autoFocus}
                            tabIndex={field.tabIndex}
                            autoComplete={field.autoComplete}
                            value={data[field.name] as string}
                            onChange={(e) => handleChange(field, e.target.value)}
                            placeholder={field.placeholder}
                        />
                    </div>
                );
        }
    };

    return (
        <form className={`flex flex-col gap-6 ${formClassName}`} onSubmit={handleSubmit}>
            <div className={`grid gap-6 ${className}`}>
                {controller.map((field) => (
                    <div key={field.name} className={field.className}>
                        {renderField(field)}
                        <InputError message={getError(field.name)} />
                    </div>
                ))}

                {children}

                <Button type="submit" className="mt-4" disabled={processing}>
                    {processing && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                    {submitText}
                </Button>
            </div>
        </form>
    );
}
