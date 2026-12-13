export interface RadioOption {
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
}
import type { HTMLFieldsetAttributes } from 'svelte/elements';
type $$ComponentProps = {
    label: string;
    options: RadioOption[];
    value?: string;
    isLabelHidden?: boolean;
    isDisabled?: boolean;
    isRequired?: boolean;
    isOptional?: boolean;
    description?: string;
    error?: string;
    name?: string;
    form?: string;
    onchange?: (value: string) => void;
    onblur?: (e: FocusEvent) => void;
    onfocus?: (e: FocusEvent) => void;
    class?: string;
} & Omit<HTMLFieldsetAttributes, 'class' | 'aria-describedby'>;
declare const RadioList: import("svelte").Component<$$ComponentProps, {}, "value">;
type RadioList = ReturnType<typeof RadioList>;
export default RadioList;
