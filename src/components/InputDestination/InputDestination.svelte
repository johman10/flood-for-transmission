<script lang="ts">
  import type { TextInputProps } from '~types/input';
  import InputPath from '~components/InputPath';
  import { formatFreeSpace } from '~helpers/freeSpaceHelper';
  import { freeSpaces, session } from '~helpers/stores';
  import { isAbsolutePath } from '~helpers/urlHelper';

  type Props = Pick<
    TextInputProps,
    'label' | 'placeholder' | 'required' | 'value'
  >;

  const TYPING_DELAY = 500;

  let { value = $bindable(), ...rest }: Props = $props();

  // The first path is already complete
  let delay = 0;

  const path = $derived(value && isAbsolutePath(value) ? value : undefined);
  // Also unknown for a folder that doesn't exist yet, which is still a valid
  // destination because Transmission creates it
  const freeSpace = $derived(path ? freeSpaces.getRecent(path) : undefined);
  // Keeps its place while the free space is unknown
  const hint = $derived.by(() => {
    if (!freeSpaces.value) return undefined;
    return freeSpace ? formatFreeSpace(freeSpace, session.value?.units) : '';
  });

  $effect(() => {
    if (!freeSpaces.value || !path) return;

    const timeout = setTimeout(() => {
      if (!freeSpace) void freeSpaces.load(path);
    }, delay);
    delay = TYPING_DELAY;
    return () => clearTimeout(timeout);
  });
</script>

<InputPath {...rest} hint={hint} bind:value={value} />
