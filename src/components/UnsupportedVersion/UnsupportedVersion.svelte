<script lang="ts">
</script>

<div class="unsupported-version">
  <h1>Your version of Transmission isn't supported</h1>
  <p>
    Flood for Transmission needs Transmission 4.1.0 or newer. Please update
    Transmission.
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
