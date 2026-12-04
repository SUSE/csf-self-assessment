<script lang="ts">
  import { Checkbox as CheckboxPrimitive } from 'bits-ui';
  import CheckIcon from '@lucide/svelte/icons/check';
  import MinusIcon from '@lucide/svelte/icons/minus';
  import { cn, type WithoutChildrenOrChild } from '../../utils/cn';

  // The styled checkbox: a boolean the author sets, for a field that is present
  // or absent rather than filled or empty. `indeterminate` comes from the
  // primitive and is unused so far — a third state needs its own reason.
  let {
    ref = $bindable(null),
    checked = $bindable(false),
    indeterminate = $bindable(false),
    class: className,
    ...restProps
  }: WithoutChildrenOrChild<CheckboxPrimitive.RootProps> = $props();
</script>

<CheckboxPrimitive.Root
  bind:ref
  data-slot="checkbox"
  class={cn(
    // The state variants key off `data-state`, which is what bits-ui writes —
    // the scaffold shipped `data-checked:` classes that never matched, so a
    // ticked box kept a transparent background and read as unticked.
    'peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-primary bg-background shadow-xs outline-none transition-colors after:absolute after:-inset-x-3 after:-inset-y-2 hover:border-primary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 dark:data-[state=checked]:bg-primary',
    className,
  )}
  bind:checked
  bind:indeterminate
  {...restProps}
>
  {#snippet children({ checked: isChecked, indeterminate: isIndeterminate })}
    <div data-slot="checkbox-indicator" class="grid place-content-center text-current [&>svg]:size-3.5">
      {#if isChecked}
        <CheckIcon />
      {:else if isIndeterminate}
        <MinusIcon />
      {/if}
    </div>
  {/snippet}
</CheckboxPrimitive.Root>
