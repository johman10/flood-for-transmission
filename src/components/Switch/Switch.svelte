<script lang="ts">
  type Props = {
    checked: boolean;
    // Only for screen readers, the text next to it isn't part of the switch
    label: string;
    onchange?: (checked: boolean) => void;
  };

  let { checked = $bindable(), label, onchange }: Props = $props();

  const handleClick = () => {
    checked = !checked;
    onchange?.(checked);
  };
</script>

<button
  type="button"
  role="switch"
  class={{ checked }}
  aria-checked={checked}
  aria-label={label}
  onclick={handleClick}
></button>

<style>
  button {
    background-color: var(--color-switch-inactive);
    width: 32px;
    height: 20px;
    border-radius: 10px;
    position: relative;
    margin: 0;
    padding: 0;
    border: 0;
    transition: background-color 0.3s cubic-bezier(0.35, 0, 0.25, 1);
    cursor: pointer;
    flex-shrink: 0;
  }

  button::after {
    content: '';
    height: 14px;
    width: 14px;
    position: absolute;
    left: 3px;
    top: 3px;
    border-radius: 50%;
    background-color: var(--color-switch-handle);
    transition: transform 0.3s cubic-bezier(0.35, 0, 0.25, 1);
    transform: 0;
  }

  .checked {
    background-color: var(--color-switch-active);
  }

  .checked::after {
    transform: translateX(12px);
  }
</style>
