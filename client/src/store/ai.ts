import type { ChatMessage, RecognitionResult, ImageGenerationResult } from '@greenly/shared';
import { chatWithModel, recognizePlantImage, type LLMMessage } from '../utils/llm';

export const aiStore = (set: any, get: any) => ({
  messages: [] as ChatMessage[],
  loading: false,
  recognition: null as RecognitionResult | null,
  generations: [] as ImageGenerationResult[],

  sendMessage: async (content: string, model = 'deepseek') => {
    const userMsg: ChatMessage = { id: Date.now().toString(), content, role: 'user', timestamp: new Date() };
    set((s: any) => ({ messages: [...s.messages, userMsg], loading: true }));

    const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), content: '', role: 'assistant', timestamp: new Date(), model };
    set((s: any) => ({ messages: [...s.messages, aiMsg] }));

    const history: LLMMessage[] = get().messages.slice(-10).map((m: ChatMessage) => ({ role: m.role, content: m.content }));

    try {
      await chatWithModel(model, content, history, (chunk: string) => {
        set((s: any) => ({
          messages: s.messages.map((m: ChatMessage) => m.id === aiMsg.id ? { ...m, content: m.content + chunk } : m),
        }));
      });
    } catch (e) {
      set((s: any) => ({
        messages: s.messages.map((m: ChatMessage) =>
          m.id === aiMsg.id ? { ...m, content: `AI 请求失败: ${e instanceof Error ? e.message : '未知错误'}` } : m
        ),
      }));
    }
    set({ loading: false });
  },

  recognizePlant: async (image: File | string) => {
    set({ loading: true });
    try {
      const result = await recognizePlantImage(image);
      set({ recognition: result, loading: false });
      return { success: true, data: result };
    } catch (e) {
      set({ loading: false });
      return { success: false, error: (e as Error).message };
    }
  },

  clearChat: () => set({ messages: [] }),
  clearRecognition: () => set({ recognition: null }),

  getModels: () => [
    { value: 'deepseek', label: 'DeepSeek', color: 'primary' },
    { value: 'kimi', label: 'Kimi', color: 'success' },
  ],
});
