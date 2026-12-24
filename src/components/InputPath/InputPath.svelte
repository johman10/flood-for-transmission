<script lang="ts">
  import type { TextInputProps } from '~types/input';
  import Input from '~components/Input';
  // @ts-expect-error ContextMenu isn't migrated to TypeScript yet
  import { Paths as PathsContextMenu } from '~components/ContextMenu';
  import { contextMenu } from '~helpers/stores';

  type Props = Omit<TextInputProps, 'type' | 'addons' | 'input'>;

  let { value = $bindable(), ...rest }: Props = $props();

  let input = $state<HTMLInputElement>();

  const onPathSelect = (path: string) => {
    value = path;
  };

  const openPathMenu = () => {
    contextMenu.open({
      element: input,
      matchElementWidth: true,
      component: PathsContextMenu,
      props: {
        onPathSelect,
      },
    });
  };
</script>

<Input
  {...rest}
  type="text"
  bind:input={input}
  bind:value={value}
  addons={[{ iconName: 'Search', onclick: openPathMenu, iconSize: '18px' }]}
/>
