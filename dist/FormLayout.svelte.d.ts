import type { Snippet } from 'svelte';
type $$ComponentProps = {
    layout?: 'vertical' | 'horizontal' | 'horizontal-labels';
    gap?: number;
    class?: string;
    children?: Snippet;
};
declare const FormLayout: import("svelte").Component<$$ComponentProps, {}, "">;
type FormLayout = ReturnType<typeof FormLayout>;
export default FormLayout;
