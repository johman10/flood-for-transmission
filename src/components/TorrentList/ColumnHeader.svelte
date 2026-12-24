<script lang="ts">
  import { resizeColumn } from '~helpers/attachments';
  import type { UiColumn } from '~helpers/configSchemas';
  import { columns, sorting, tableHeaderConfig } from '~helpers/stores';

  type Props = {
    column: UiColumn;
  };

  let { column }: Props = $props();

  const sorted = $derived(sorting.value.id === column.id);

  const handleResize = (width: number) => {
    columns.setWidth(column.id, width);
  };

  const handleClick = () => {
    sorting.updateToColumn(column.id);
  };
</script>

<th
  class={[
    'header',
    { wrap: tableHeaderConfig.value, sorting: sorted },
    sorted && sorting.value.direction,
  ]}
  style:width="{column.width}px"
  onclick={handleClick}
>
  {columns.getColumnLabel(column.id)}
  <span class="handle" {@attach resizeColumn(handleResize)}></span>
</th>

<style>
  .header {
    font-size: 13px;
    white-space: nowrap;
    border-right: 1px solid var(--color-column-header-border);
    cursor: pointer;
    flex: 0 0 auto;
    transition: color 0.15s;
    font-weight: 400;
    text-align: left;
    height: 24px;
    background-color: var(--color-column-header-background);
    box-shadow: 0 1px 0 var(--color-column-header-shadow);
    color: var(--color-column-header-text);
    position: sticky;
    top: 0;
    z-index: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    padding: 0 8px;
    transition: padding 200ms;
  }

  .header.sorting {
    color: var(--color-column-header-text-active);
    font-weight: 700;
    padding: 0 16px 0 8px;
  }

  .header.wrap {
    white-space: normal;
  }

  .header:after {
    border-left: 4px solid transparent;
    border-right: 4px solid transparent;
    border-top: 5px solid;
    content: '';
    margin-top: -3px;
    opacity: 0;
    position: absolute;
    right: 8px;
    top: 50%;
    transition:
      opacity 200ms,
      transform 200ms;
  }

  .header.sorting:after {
    opacity: 0.5;
  }

  .header.asc:after {
    transform: rotate(180deg);
  }

  .handle {
    top: 0;
    right: 0;
    width: 5px;
    position: absolute;
    cursor: col-resize;
    user-select: none;
    touch-action: none;
    height: 100%;
  }
</style>
