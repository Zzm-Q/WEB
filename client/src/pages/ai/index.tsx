import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Field, Loading } from 'react-vant';
import { Search, PhotoO, Arrow } from '@react-vant/icons';
import { useAI } from '../../hooks';

const AIPage: React.FC = () => {
  const navigate = useNavigate();
  const { messages, loading, sendMessage, clearChat } = useAI() as any;
  const [input, setInput] = useState('');
  const [model, setModel] = useState('deepseek');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const msg = input; setInput('');
    await sendMessage(msg, model);
  };

  const features = [
    { icon: <Search />, title: '植物识别', desc: '拍照识别植物，获取养护建议', action: () => navigate('/ai/recognition'), color: '#2196F3' },
    { icon: <PhotoO />, title: '切换模型', desc: `当前: ${model === 'deepseek' ? 'DeepSeek' : 'Kimi'}`, action: () => setModel(m => m === 'deepseek' ? 'kimi' : 'deepseek'), color: '#FF9800' },
    { icon: <span>⚙️</span>, title: 'AI 设置', desc: '配置 API Key', action: () => navigate('/ai/settings'), color: '#9C27B0' },
  ];

  return (
    <div style={{ padding: 16, paddingTop: 20, height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ marginBottom: 16 }}>AI 植物助手 🤖</h2>

      <div style={{ flex: 1, overflow: 'auto', marginBottom: 12 }}>
        {messages.length === 0 ? (
          <div>
            <Card style={{ marginBottom: 16, textAlign: 'center', padding: 24 }}>
              <p style={{ fontSize: 40 }}>🌱</p>
              <h3>有什么可以帮你？</h3>
              <p style={{ color: '#999' }}>我是你的专属植物养护顾问</p>
            </Card>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {features.map((f, i) => (
                <Card key={i} onClick={f.action} style={{ textAlign: 'center', padding: 12, cursor: 'pointer' }}>
                  <span style={{ color: f.color }}>{f.icon}</span>
                  <p style={{ fontWeight: 500, marginTop: 4 }}>{f.title}</p>
                  <p style={{ fontSize: 12, color: '#999' }}>{f.desc}</p>
                </Card>
              ))}
            </div>
            {!import.meta.env.VITE_DEEPSEEK_API_KEY && !import.meta.env.VITE_KIMI_API_KEY && (
              <Card style={{ marginTop: 12, background: '#fff3e0' }}>
                <p style={{ fontSize: 12, color: '#e65100' }}>⚠️ 请前往 <a href="/ai/settings" style={{color:'#e65100'}}>AI 设置</a> 配置 API Key</p>
              </Card>
            )}
          </div>
        ) : (
          messages.map((m: any) => (
            <div key={m.id} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: 12 }}>
              <div style={{ maxWidth: '80%', padding: '10px 14px', borderRadius: 12, background: m.role === 'user' ? '#4CAF50' : '#f5f5f5', color: m.role === 'user' ? '#fff' : '#333', whiteSpace: 'pre-wrap', fontSize: 14 }}>
                {m.content || (m.role === 'assistant' && loading ? <Loading type="spinner" size="small" /> : '')}
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', borderTop: '1px solid #eee', paddingTop: 8 }}>
        <Button size="small" plain onClick={clearChat} style={{ flexShrink: 0 }}>清空</Button>
        <Field value={input} onChange={setInput} placeholder="输入问题..." onKeyPress={(e: any) => e.key === 'Enter' && handleSend()} style={{ flex: 1 }} />
        <Button type="primary" size="small" icon={<Arrow />} onClick={handleSend} loading={loading} disabled={!input.trim()} style={{ flexShrink: 0 }} />
      </div>
    </div>
  );
};

export default AIPage;
