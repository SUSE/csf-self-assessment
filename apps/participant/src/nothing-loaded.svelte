<script lang="ts">
  import { buttonVariants } from '@csf/platform/ui/button';

  type Props = {
    onLoad: () => void;
  };
  let { onLoad }: Props = $props();
</script>

<h2 class="text-lg font-semibold text-foreground">Nothing loaded</h2>
<p class="text-sm text-muted-foreground">
  Load the workbook-assessment file provided by your workshop facilitator to begin your assessment.
</p>
<button class={buttonVariants({ variant: 'default' })} onclick={onLoad}>Load</button>
