<script lang="ts">
  import { t } from '~helpers/translationHelper';
</script>

<div class="unsupported-version">
  <h1>{t('unsupportedVersion.title')}</h1>
  <p>
    {t('unsupportedVersion.text')}
  </p>
</div>

<style>
  .unsupported-version {
    background-color: var(--color-torrent-list-background);
    color: var(--color-torrent-text);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 25px;
    font-size: 14px;
    text-align: center;
  }

  h1 {
    font-size: 20px;
    font-weight: 500;
  }
</style>
