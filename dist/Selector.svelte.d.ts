export interface SelectorOptionData {
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
}
export type SelectorOption = string | SelectorOptionData | {
    type: 'divider';
} | {
    type: 'section';
    title: string;
    options: (string | SelectorOptionData)[];
};
import type { HTMLButtonAttributes } from 'svelte/elements';
type $$ComponentProps = {
    label: string;
    options: SelectorOption[];
    value?: string | null;
    placeholder?: string;
    description?: string;
    error?: string;
    isLabelHidden?: boolean;
    isDisabled?: boolean;
    isReadOnly?: boolean;
    isRequired?: boolean;
    isOptional?: boolean;
    hasClear?: boolean;
    hasSearch?: boolean;
    searchPlaceholder?: string;
    emptyText?: string;
    emptySearchText?: string;
    isDefaultOpen?: boolean;
    name?: string;
    form?: string;
    onchange?: (value: string | null) => void;
    onblur?: (e: FocusEvent) => void;
    onfocus?: (e: FocusEvent) => void;
    class?: string;
} & Omit<HTMLButtonAttributes, 'type' | 'class' | 'role' | 'disabled' | 'onclick' | 'onkeydown' | 'onblur' | 'onfocus' | 'aria-haspopup' | 'aria-expanded' | 'aria-controls' | 'aria-labelledby' | 'aria-activedescendant' | 'aria-required' | 'aria-readonly' | 'aria-invalid' | 'aria-describedby'>;
declare const Selector: import("svelte").Component<$$ComponentProps, {}, "value">;
type Selector = ReturnType<typeof Selector>;
export default Selector;
