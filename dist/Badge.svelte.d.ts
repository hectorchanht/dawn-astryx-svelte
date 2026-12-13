import type { Snippet } from 'svelte';
export type BadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'error' | 'blue' | 'cyan' | 'green' | 'orange' | 'pink' | 'purple' | 'red' | 'teal' | 'yellow';
type $$ComponentProps = {
    label?: string;
    variant?: BadgeVariant;
    icon?: Snippet;
    class?: string;
    children?: Snippet;
};
declare const Badge: import("svelte").Component<$$ComponentProps, {}, "">;
type Badge = ReturnType<typeof Badge>;
export default Badge;
