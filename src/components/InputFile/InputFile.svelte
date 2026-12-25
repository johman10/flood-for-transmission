<script lang="ts">
  import type {
    DragEventHandler,
    FormEventHandler,
    HTMLInputAttributes,
  } from 'svelte/elements';
  import Icon from '~components/Icon';
  import { areAllFilesValid, getUniqueFiles } from '~helpers/fileHelper';

  type Props = Omit<
    HTMLInputAttributes,
    'type' | 'id' | 'value' | 'files' | 'oninput'
  > & {
    files: File[];
    label: string;
    accept: string;
    required?: boolean;
    multiple?: boolean;
  };

  const id = $props.id();

  let {
    files = $bindable(),
    label,
    accept,
    required = false,
    multiple = false,
    ...rest
  }: Props = $props();

  let hovering = $state(false);
  let invalid = $state(false);

  const acceptList = $derived(
    accept
      .split(',')
      .map((type) => type.trim())
      .filter(Boolean)
  );

  const handleFiles = (fileList?: FileList | null) => {
    const newFiles = Array.from(fileList ?? []);
    if (!newFiles.length) return;

    invalid = !areAllFilesValid(newFiles, acceptList);
    if (invalid) return;

    files = multiple
      ? getUniqueFiles([...files, ...newFiles])
      : newFiles.slice(0, 1);
  };

  const handleDragOver: DragEventHandler<HTMLElement> = (event) => {
    event.preventDefault();
    hovering = true;
  };

  const handleDragLeave: DragEventHandler<HTMLElement> = (event) => {
    event.preventDefault();
    hovering = false;
  };

  const handleDrop: DragEventHandler<HTMLElement> = (event) => {
    event.preventDefault();
    hovering = false;
    handleFiles(event.dataTransfer?.files);
  };

  const handleInput: FormEventHandler<HTMLInputElement> = (event) => {
    handleFiles(event.currentTarget.files);
    // Allows selecting the same file again after removing it
    event.currentTarget.value = '';
  };

  const removeFile = (removedFile: File) => {
    files = files.filter((file) => file !== removedFile);
  };
</script>

<label class="label-text" for={id}>{label}</label>
{#if files.length}
  <ul class="file-list">
    {#each files as file (file)}
      <li class="file-item">
        <span class="file-label">
          <Icon name="File" />
          {file.name}
        </span>
        <button
          class="remove-file-button"
          type="button"
          aria-label="Remove {file.name}"
          onclick={() => removeFile(file)}
        >
          <Icon name="Close" />
        </button>
      </li>
    {/each}
  </ul>
{/if}
<label
  for={id}
  class={['zone', { invalid, file: files.length, hovering }]}
  ondragenter={handleDragOver}
  ondragover={handleDragOver}
  ondragleave={handleDragLeave}
  ondrop={handleDrop}
>
  <Icon name="Files" />
  {#if invalid}
    You're trying to upload a file that's not a torrent, please try again.
  {:else}
    Drop some files here, or click to browse.
  {/if}
  <input
    {...rest}
    type="file"
    id={id}
    accept={accept}
    required={required && !files.length}
    multiple={multiple}
    oninput={handleInput}
  />
</label>

<style>
  .label-text {
    display: block;
    font-size: 13px;
    margin-bottom: 3px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .file-list {
    list-style: none;
    outline: none;
    background-color: var(--color-input-file-background);
    border: 1px solid var(--color-input-file-border);
    border-bottom: 0;
    border-top-left-radius: 4px;
    border-top-right-radius: 4px;
    color: var(--color-input-file-text);
    font-size: 14px;
  }

  .file-item {
    display: flex;
    overflow: hidden;
    padding: 7.5px 12px;
    text-overflow: ellipsis;
    transition: background-color 0.25s;
    white-space: nowrap;
    line-height: 1.25;
    align-items: center;
    justify-content: space-between;
  }

  .file-item:not(:last-child) {
    border-bottom: solid 1px var(--color-input-file-border);
  }

  .file-label {
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .file-label > :global(.icon) {
    height: 14px;
    fill: currentColor;
    margin-right: 4px;
    opacity: 0.5;
  }

  .file-item:hover .remove-file-button {
    background-color: var(--color-input-file-remove-background-active);
    transition: background-color 125ms;
    fill: var(--color-input-file-remove-icon-active);
  }

  .remove-file-button {
    border: 0;
    border-radius: 3px;
    padding: 3px;
    display: flex;
    fill: var(--color-input-file-remove-icon);
    background-color: var(--color-input-file-remove-background);
    cursor: pointer;
  }

  .remove-file-button > :global(.icon) {
    height: 12px;
  }

  .zone.file {
    border-top-left-radius: 0;
    border-top-right-radius: 0;
  }

  .zone {
    cursor: pointer;
    font-size: 12px;
    padding: 25px;
    margin-bottom: 15px;
    display: flex;
    flex-direction: column;
    align-items: center;
    color: var(--color-input-file-text);
    outline: none;
    background-color: var(--color-input-file-background);
    border: 1px solid var(--color-input-file-border);
    border-radius: 4px;
    fill: var(--color-input-file-icon);
    position: relative;
  }

  .zone.hovering,
  .zone:hover {
    border-color: var(--color-input-file-border-active);
    fill: var(--color-input-file-icon-active);
  }

  .zone.invalid {
    fill: var(--color-input-file-icon-invalid);
  }

  .zone > :global(.icon) {
    height: 64px;
    transition: fill 0.25s;
    width: 64px;
  }

  input {
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    opacity: 0;
    pointer-events: none;
  }
</style>
