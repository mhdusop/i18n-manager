import { Dialog as DialogPrimitive } from 'bits-ui';

export { default as Root } from './dialog.svelte';
export { default as Content } from './dialog-content.svelte';
export { default as Header } from './dialog-header.svelte';
export { default as Title } from './dialog-title.svelte';
export { default as Description } from './dialog-description.svelte';
export { default as Footer } from './dialog-footer.svelte';
export const Trigger = DialogPrimitive.Trigger;
export const Close = DialogPrimitive.Close;
export const Portal = DialogPrimitive.Portal;
export const Overlay = DialogPrimitive.Overlay;

// also keep old names for any legacy usage
export { default as Dialog } from './dialog.svelte';
export { default as DialogContent } from './dialog-content.svelte';
export { default as DialogHeader } from './dialog-header.svelte';
export { default as DialogTitle } from './dialog-title.svelte';
export { default as DialogDescription } from './dialog-description.svelte';
export { default as DialogFooter } from './dialog-footer.svelte';
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
