import { ReactNode } from 'react';

export type InputType =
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
    | 'textarea'
    | 'switch'
    | 'multiselect'
    | 'richtext';

export type ValidationRule = {
    pattern?: RegExp;
    minLength?: number;
    maxLength?: number;
    min?: number | string;
    max?: number | string;
    required?: boolean;
    customValidator?: (value: any) => string | null;
};

export type Option = {
    value: string | number;
    label: string;
    disabled?: boolean;
};

export type FormFieldBase = {
    /** Unique identifier for the field */
    name: string;

    /** Label text for the field */
    label?: string;

    /** Type of input field */
    type: InputType;

    /** Placeholder text */
    placeholder?: string;

    /** Whether the field is required */
    required?: boolean;

    /** Auto-complete attribute value */
    autoComplete?: string;

    /** Whether the field should auto-focus */
    autoFocus?: boolean;

    /** Tab index for the field */
    tabIndex?: number;

    /** Whether the field is disabled */
    disabled?: boolean;

    /** Additional class names for styling */
    className?: string;

    /** Class names for the label */
    labelClassName?: string;

    /** Class names for the input element */
    inputClassName?: string;

    /** Class names for the error message */
    errorClassName?: string;

    /** Default value for the field */
    defaultValue?: any;

    /** Help text or description */
    helpText?: string | ReactNode;

    /** Validation rules */
    validation?: ValidationRule;

    /** Whether to show character counter (for text inputs) */
    showCounter?: boolean;

    /** Icon to display before the input */
    prefixIcon?: ReactNode;

    /** Icon to display after the input */
    suffixIcon?: ReactNode;

    /** Callback when the field value changes */
    onChange?: (value: any) => void;

    /** Callback when the field is blurred */
    onBlur?: (value: any) => void;
};

export type TextField = FormFieldBase & {
    type: Exclude<InputType, 'checkbox' | 'radio' | 'select' | 'textarea' | 'multiselect' | 'switch' | 'richtext'>;
    value?: string | number;
};

export type CheckboxField = FormFieldBase & {
    type: 'checkbox';
    checked?: boolean;
    value?: string;
};

export type SwitchField = FormFieldBase & {
    type: 'switch';
    checked?: boolean;
};

export type RadioField = FormFieldBase & {
    type: 'radio';
    options: Option[];
    value?: string | number;
    layout?: 'horizontal' | 'vertical';
};

export type SelectField = FormFieldBase & {
    type: 'select';
    options: Option[];
    value?: string | number;
    multiple?: false;
    isClearable?: boolean;
    isSearchable?: boolean;
};

export type MultiSelectField = FormFieldBase & {
    type: 'multiselect';
    options: Option[];
    value?: (string | number)[];
    isClearable?: boolean;
    isSearchable?: boolean;
};

export type TextareaField = FormFieldBase & {
    type: 'textarea';
    value?: string;
    rows?: number;
    cols?: number;
    maxLength?: number;
};

export type RichTextField = FormFieldBase & {
    type: 'richtext';
    value?: string;
};

export type FileField = FormFieldBase & {
    type: 'file';
    value?: File | File[] | null;
    accept?: string;
    multiple?: boolean;
    maxSize?: number; // in bytes
};

export type FormField =
    | TextField
    | CheckboxField
    | SwitchField
    | RadioField
    | SelectField
    | MultiSelectField
    | TextareaField
    | RichTextField
    | FileField;

export type FormController = FormField[];

export type FormLayout = 'vertical' | 'horizontal' | 'inline';

export interface FormProps<T extends Record<string, any>> {
    /** Array of form field configurations */
    controller: FormController;

    /** Submit handler */
    onSubmit: (data: T) => void;

    /** Text for the submit button */
    submitText?: string;

    /** Initial form data */
    initialData?: Partial<T>;

    /** Additional children to render in the form */
    children?: ReactNode;

    /** Class name for the form container */
    className?: string;

    /** Class name for the form element */
    formClassName?: string;

    /** Layout direction for the form */
    layout?: FormLayout;

    /** Whether the form is submitting */
    submitting?: boolean;

    /** Custom submit button */
    submitButton?: ReactNode;

    /** Custom reset button */
    resetButton?: ReactNode;

    /** Whether to show reset button */
    showReset?: boolean;

    /** Callback when form is reset */
    onReset?: () => void;

    /** Custom footer content */
    footer?: ReactNode;
}
