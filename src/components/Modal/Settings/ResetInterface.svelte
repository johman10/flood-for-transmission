<script lang="ts">
  import ActionForm from '~components/Modal/ActionForm.svelte';
  import { resetOptions } from '~helpers/optionHelper';
  import { alerts } from '~helpers/stores';

  const handleSubmit = () => {
    resetOptions();
    alerts.add('Successfully reset the interface settings');
  };
</script>

<ActionForm
  title="Reset interface settings"
  submitLabel="Reset settings"
  errorMessage="Failed to reset the interface settings"
  onsubmit={handleSubmit}
>
  <p>
    Are you sure you want to reset the interface settings for this browser? This
    includes your columns, sorting and common paths.
  </p>
  <p>Your torrents and the settings of Transmission stay the same.</p>
</ActionForm>

<style>
  p {
    font-size: 14px;
    line-height: 1.5;
  }

  p + p {
    margin-top: 10px;
  }
</style>
