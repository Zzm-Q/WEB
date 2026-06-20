export interface LLMMessage { role: string; content: string }

function getApiKey(model: string): string {
  if (model === 'kimi' || model.startsWith('moonshot')) {
    return localStorage.getItem('greenly_kimi_key') || import.meta.env.VITE_KIMI_API_KEY || '';
  }
  return localStorage.getItem('greenly_deepseek_key') || import.meta.env.VITE_DEEPSEEK_API_KEY || '';
}

const DEEPSEEK_URL = 'https://api.deepseek.com/chat/completions';
const KIMI_URL = 'https://api.moonshot.cn/v1/chat/completions';

export async function chatWithModel(
  model: string, userMessage: string, chatHistory: LLMMessage[],
  onChunk: (chunk: string) => void
): Promise<void> {
  const key = getApiKey(model);
  if (!key) throw new Error(`${model === 'kimi' ? 'Kimi' : 'DeepSeek'} API Key 未配置，请在 AI 设置中配置`);

  const url = model === 'kimi' || model.startsWith('moonshot') ? KIMI_URL : DEEPSEEK_URL;
  const m = model === 'kimi' ? 'moonshot-v1-8k' : 'deepseek-chat';

  const messages: LLMMessage[] = [
    { role: 'system', content: '你是专业的植物养护助手，请用中文回答，保持专业友好。' },
    ...chatHistory,
    { role: 'user', content: userMessage },
  ];

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: m, messages, stream: true }),
  });
  if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error((err as any).error?.message || `请求失败: ${res.status}`); }
  if (!res.body) throw new Error('未返回流式响应');

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split('\n');
    buf = lines.pop() || '';
    for (const line of lines) {
      if (!line.trim() || !line.startsWith('data: ')) continue;
      const json = line.slice(6);
      if (json === '[DONE]') continue;
      try { const c = JSON.parse(json).choices?.[0]?.delta?.content; if (c) onChunk(c); } catch {}
    }
  }
}

export async function recognizePlantImage(image: File | string) {
  const key = localStorage.getItem('greenly_kimi_key') || import.meta.env.VITE_KIMI_API_KEY || '';
  if (!key) throw new Error('Kimi API Key 未配置');

  let base64: string;
  if (typeof image === 'string') { base64 = image; }
  else {
    base64 = await new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => { const s = r.result as string; res(s.split(',')[1]); };
      r.onerror = rej; r.readAsDataURL(image);
    });
  }

  const imgUrl = typeof image === 'string' && image.startsWith('data:') ? image : `data:image/jpeg;base64,${base64}`;
  const res = await fetch(KIMI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: 'moonshot-v1-8k-vision-preview',
      messages: [{ role: 'user', content: [
        { type: 'image_url', image_url: { url: imgUrl } },
        { type: 'text', text: '请识别这株植物，返回JSON：{"plantName":"名称","species":"品种","confidence":0.95,"careTips":["建议"]}。只返回JSON。' },
      ]}],
      temperature: 0.3,
    }),
  });
  if (!res.ok) throw new Error(`识别失败: ${res.status}`);
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || '';
  try {
    const r = JSON.parse(text.replace(/```json\n?|\n?```/g, '').trim());
    return {
      plantName: r.plantName || '未知', species: r.species || '未知',
      confidence: r.confidence || 0.7, careTips: r.careTips || [],
      image: typeof image === 'string' ? image : URL.createObjectURL(image as File),
    };
  } catch {
    return {
      plantName: '识别结果', species: '', confidence: 0.5,
      careTips: text.split('\n').filter((l: string) => l.trim()),
      image: typeof image === 'string' ? image : URL.createObjectURL(image as File),
    };
  }
}

export function testApiKey(model: string, key: string): Promise<boolean> {
  const url = model === 'kimi' ? KIMI_URL : DEEPSEEK_URL;
  const m = model === 'kimi' ? 'moonshot-v1-8k' : 'deepseek-chat';
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: m, messages: [{ role: 'user', content: 'hi' }], max_tokens: 5 }),
  }).then(r => r.ok).catch(() => false);
}
