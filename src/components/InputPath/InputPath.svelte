<script lang="ts">
  import type { TextInputProps } from '~types/input';
  import Input from '~components/Input';
  import { Paths as PathsContextMenu } from '~components/ContextMenu';
  import { PATH_VALIDATION_REGEX } from '~helpers/constants/paths';
  import { contextMenu } from '~helpers/stores';

  type Props = Omit<TextInputProps, 'type' | 'addons' | 'input'>;

  let {
    value = $bindable(),
    pattern = PATH_VALIDATION_REGEX,
    validationMessage = 'This must be an absolute path.',
    ...rest
  }: Props = $props();

  let input = $state<HTMLInputElement>();

  const onPathSelect = (path: string) => {
    value = path;
  };

  const openPathMenu = () => {
    if (!input) return;

    contextMenu.open({
      element: input,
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
  pattern={pattern}
  validationMessage={validationMessage}
  bind:input={input}
  bind:value={value}
  addons={[
    {
      iconName: 'Search',
      label: 'Choose a common path',
      onclick: openPathMenu,
      iconSize: '18px',
    },
  ]}
/>
