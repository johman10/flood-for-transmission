<script lang="ts">
  import ActionForm from '~components/Modal/ActionForm.svelte';
  import { resetOptions } from '~helpers/optionHelper';
  import { alerts } from '~helpers/stores';
  import { t } from '~helpers/translationHelper';

  const handleSubmit = async () => {
    await resetOptions();
    alerts.add(t('resetInterface.succeeded'));
  };
</script>

<ActionForm
  title={t('resetInterface.title')}
  submitLabel={t('resetInterface.submit')}
  errorMessage={t('resetInterface.failed')}
  onsubmit={handleSubmit}
>
  <p>
    {t('resetInterface.question')}
  </p>
  <p>{t('resetInterface.unaffected')}</p>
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
