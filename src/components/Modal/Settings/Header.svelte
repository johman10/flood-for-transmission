<script lang="ts">
  type Props = {
    text: string;
  };

  let { text }: Props = $props();
</script>

<h2>{text}</h2>

<style>
  h2 {
    color: #fff;
    font-size: 14px;
    font-weight: 500;
    margin: 12px 0;
  }
</style>
