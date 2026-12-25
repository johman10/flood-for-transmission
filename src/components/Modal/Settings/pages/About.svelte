<script lang="ts">
  import Header from '~components/Modal/Settings/Header.svelte';
  import { SESSION_COLUMN } from '~helpers/constants/columns';
  import { session } from '~helpers/stores';

  // The name of the git tag, for example v2.0.0
  const releaseTag = import.meta.env.VERSION;

  let transmissionVersion = $state<string>();

  const loadTransmissionVersion = async () => {
    try {
      const data = await session.addColumns([SESSION_COLUMN.VERSION]);
      transmissionVersion = data[SESSION_COLUMN.VERSION];
    } catch (error) {
      console.error(error);
    }
  };
  void loadTransmissionVersion();
</script>

<Header text="Flood Transmission" />
<p>
  Flood for Transmission is an alternative Web UI for Transmission. It's a
  frontend web app that doesn't require any extra service running to communicate
  with Transmission. Even though it's a work-in-progress, it's definitely good
  enough to use.
</p>
<p>
  Flood for Transmission is a clone of
  <a href="https://github.com/Flood-UI/flood" target="_blank">Flood</a>, which
  is originally built for rTorrent. All design and feature credit goes out to
  the creators of that. The code however is not a copy at all, it's been built
  from the ground up to make it work with Transmission.
</p>

<Header text="Version" />
<p>
  Flood for Transmission:
  {#if releaseTag}
    <a
      href="https://github.com/johman10/flood-for-transmission/releases/tag/{releaseTag}"
      target="_blank"
    >
      {releaseTag.replace(/^v/, '')}
    </a>
  {:else}
    Development build
  {/if}
  {#if transmissionVersion}
    <br />
    Transmission: {transmissionVersion}
  {/if}
</p>

<Header text="Feedback" />
<p>
  If you have a specific issue or bug, please file a
  <a
    href="https://github.com/johman10/flood-for-transmission/issues/new"
    target="_blank"
  >
    GitHub issue
  </a>. Also feel free to bring up feature requests that way.
</p>

<style>
  p {
    color: var(--color-modal-text);
    font-size: 14px;
    margin-bottom: 15px;
  }

  a {
    color: var(--color-modal-link);
    text-decoration: none;
  }
</style>
