import type { Snippet } from 'svelte';
type $$ComponentProps = {
    label: string;
    inputId?: string;
    isGroupLabel?: boolean;
    isLabelHidden?: boolean;
    isDisabled?: boolean;
    isOptional?: boolean;
    isRequired?: boolean;
    description?: string;
    descriptionID?: string;
    error?: string;
    errorID?: string;
    class?: string;
    children?: Snippet;
};
declare const Field: import("svelte").Component<$$ComponentProps, {}, "">;
type Field = ReturnType<typeof Field>;
export default Field;
