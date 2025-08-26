// src/lib/uploadPhoto.ts
export type PurchaseMeta = {
  date?: string;
  username?: string;
  product?: string;
  total?: number;
  location?: string;
  note?: string;
  orderUid?: string;
};

export type UploadResponse = {
  status: 'ok';
  fileId: string;
  webViewUrl: string;
  photoUrl: string;
};

export async function uploadPhoto(file: File, meta?: PurchaseMeta): Promise<UploadResponse> {
  const base = import.meta.env.VITE_N8N_BASE;
  if (!base) throw new Error('VITE_N8N_BASE не задан');

  // если нужно тестить неактивный WF — задай VITE_N8N_PATH=/webhook-test/purchase
  const path = import.meta.env.VITE_N8N_PATH || '/webhook/purchase';
  const url = `${base.replace(/\/$/, '')}${path.startsWith('/') ? path : '/' + path}`;

  const fd = new FormData();
  fd.append('file', file, file.name);     // ВАЖНО: имя поля 'file'
  fd.append('filename', file.name);
  if (meta) fd.append('meta', JSON.stringify(meta));

  const headers: Record<string, string> = {};
  const secret = (import.meta as any).env.VITE_N8N_SECRET as string | undefined;
  if (secret) headers['X-SECRET'] = secret;

  const res = await fetch(url, { method: 'POST', body: fd, headers });
  if (!res.ok) {
    const t = await res.text().catch(() => '');
    throw new Error(`Помилка завантаження: ${res.status} ${t}`);
  }
  const data = (await res.json()) as UploadResponse;
  if (!data?.photoUrl) throw new Error('Некоректна відповідь від n8n (нема photoUrl)');
  return data;
}
