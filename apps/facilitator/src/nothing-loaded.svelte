<script lang="ts">
  import { buttonVariants } from '@csf/platform/ui/button';

  type Props = {
    onLoad: () => void;
  };
  let { onLoad }: Props = $props();
</script>

<h2 class="text-lg font-semibold text-foreground">Nothing loaded</h2>
<p class="text-sm text-muted-foreground">
  Load a workbook to prepare an estate and seed parties, or load a workbook-assessment to start merging participant partials.
</p>
<button class={buttonVariants({ variant: 'default' })} onclick={onLoad}>Load</button>
