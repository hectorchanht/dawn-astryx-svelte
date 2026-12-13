import type { Snippet } from 'svelte';
export interface TabItem {
    value: string;
    label: string;
    disabled?: boolean;
}
type $$ComponentProps = {
    tabs: TabItem[];
    value?: string;
    onChange?: (value: string) => void;
    class?: string;
    panel?: Snippet<[{
        value: string;
    }]>;
};
declare const Tabs: import("svelte").Component<$$ComponentProps, {}, "value">;
type Tabs = ReturnType<typeof Tabs>;
export default Tabs;
