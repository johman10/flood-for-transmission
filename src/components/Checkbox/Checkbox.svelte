<script lang="ts">
  import Icon from '~components/Icon';

  type Props = {
    checked: boolean;
    onchange?: (checked: boolean) => void;
    label?: string;
    hint?: string;
  };

  const id = $props.id();

  let { checked = $bindable(), onchange, label, hint }: Props = $props();
</script>

<div class="checkbox">
  <label for={id}>
    <input
      type="checkbox"
      id={id}
      bind:checked={checked}
      onchange={(event) => onchange?.(event.currentTarget.checked)}
    />
    <div class={['indicator', { checked }]}>
      <Icon name="CheckboxCheckmark" viewBox="0 0 18 18" />
    </div>
    {#if label}<div class="label">{label}</div>{/if}
  </label>
  {#if hint}<div class="hint">{hint}</div>{/if}
</div>

<style>
  label {
    align-items: center;
    cursor: pointer;
    display: flex;
    align-items: center;
    outline: none;
    position: relative;
    font-size: 14px;
    transition: color 0.25s ease-in-out;
  }

  /* Invisible instead of hidden, because it still has to get the focus */
  input {
    opacity: 0;
    position: absolute;
  }

  .indicator {
    border-radius: 4px;
    background: var(--color-checkbox-background);
    border: 1px solid var(--color-checkbox-border);
    height: 18px;
    width: 18px;
    fill: var(--color-checkbox-mark);
    transition-property: color, background-color, border-color, fill;
    transition-duration: 0.25s;
    transition-timing-function: ease-in-out;
  }

  .indicator > :global(.icon) {
    opacity: 0;
    transition: opacity 0.25s ease-in-out;
  }

  .label {
    margin-left: 6px;
  }

  .checkbox:active .indicator > :global(.icon) {
    opacity: 0.25;
  }

  .checkbox .indicator.checked > :global(.icon) {
    opacity: 1;
  }

  .checkbox:active {
    color: var(--color-checkbox-text-active);
  }

  .checkbox:active .indicator,
  input:focus-visible + .indicator {
    background-color: var(--color-checkbox-background-active);
    border-color: var(--color-checkbox-border-active);
    fill: var(--color-checkbox-mark-active);
  }

  .hint {
    font-size: 12px;
    display: block;
    margin-top: 5px;
  }
</style>
