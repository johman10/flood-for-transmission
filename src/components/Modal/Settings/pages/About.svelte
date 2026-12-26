<script lang="ts">
  import Header from '~components/Modal/Settings/Header.svelte';
  import Translation from '~components/Translation';
  import { SESSION_COLUMN } from '~helpers/constants/columns';
  import { session } from '~helpers/stores';
  import { t } from '~helpers/translationHelper';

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
  {t('settings.about.introduction')}
</p>
<p>
  {#snippet floodLink(text: string)}
    <a href="https://github.com/Flood-UI/flood" target="_blank">{text}</a>
  {/snippet}
  <Translation key="settings.about.origin" tags={{ link: floodLink }} />
</p>

<Header text={t('settings.about.version')} />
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
    {t('settings.about.developmentBuild')}
  {/if}
  {#if transmissionVersion}
    <br />
    Transmission: {transmissionVersion}
  {/if}
</p>

<Header text={t('settings.about.feedback')} />
<p>
  {#snippet issueLink(text: string)}
    <a
      href="https://github.com/johman10/flood-for-transmission/issues/new"
      target="_blank"
    >
      {text}
    </a>
  {/snippet}
  <Translation key="settings.about.feedbackText" tags={{ link: issueLink }} />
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
