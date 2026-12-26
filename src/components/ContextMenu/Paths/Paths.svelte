<script lang="ts">
  import { paths, modals, contextMenu } from '~helpers/stores';
  import { t } from '~helpers/translationHelper';
  import { Settings } from '~components/Modal';

  type Props = {
    onPathSelect: (path: string) => void;
  };

  let { onPathSelect }: Props = $props();

  const selectPath = (path: string) => {
    // The props are gone once the menu is closed
    onPathSelect(path);
    contextMenu.close();
  };

  const openSettings = () => {
    contextMenu.close();
    modals.open({
      component: Settings,
      large: true,
      props: { activePageId: 'user-interface' },
    });
  };
</script>

{#each paths.value as path (path)}
  <li onclick={() => selectPath(path)}>{path}</li>
{:else}
  <li onclick={openSettings}>
    {t('fields.noPaths')}
  </li>
{/each}
