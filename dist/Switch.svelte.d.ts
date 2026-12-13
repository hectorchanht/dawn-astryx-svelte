import type { HTMLInputAttributes } from 'svelte/elements';
type $$ComponentProps = {
    label: string;
    checked?: boolean;
    isDisabled?: boolean;
    isRequired?: boolean;
    isLabelHidden?: boolean;
    description?: string;
    name?: string;
    value?: string;
    form?: string;
    onchange?: (checked: boolean) => void;
    onblur?: (e: FocusEvent) => void;
    onfocus?: (e: FocusEvent) => void;
    class?: string;
} & Omit<HTMLInputAttributes, 'type' | 'role' | 'checked' | 'disabled' | 'required' | 'name' | 'value' | 'form' | 'class' | 'onchange' | 'onblur' | 'onfocus' | 'aria-checked' | 'aria-describedby'>;
declare const Switch: import("svelte").Component<$$ComponentProps, {}, "checked">;
type Switch = ReturnType<typeof Switch>;
export default Switch;
