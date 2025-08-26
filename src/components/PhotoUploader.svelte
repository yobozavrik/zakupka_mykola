<script lang="ts">
  import { uploadPhoto } from '$lib/uploadPhoto';

  let loading = false;
  let photoUrl: string | null = null;
  let error: string | null = null;

  async function onFileChange(e: Event) {
    const input = e.target as HTMLInputElement;
    const f = input.files?.[0];
    if (!f) return;

    loading = true; error = null;
    try {
      const meta = { date: new Date().toISOString().slice(0, 10) };
      const { photoUrl: url } = await uploadPhoto(f, meta);
      photoUrl = url;     // ← сохрани куда тебе нужно (в стор заказа и т.п.)
    } catch (e) {
      error = (e as Error).message;
    } finally {
      loading = false;
    }
  }
</script>

<label>Додати фото</label>
<input type="file" accept="image/*" on:change={onFileChange} />

{#if loading}<div>Завантаження...</div>{/if}
{#if error}<div style="color:red">{error}</div>{/if}
{#if photoUrl}
  <div style="margin-top:8px">
    <img src={photoUrl} alt="Чек" style="max-width:240px" />
  </div>
{/if}
