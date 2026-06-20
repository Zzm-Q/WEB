import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Field, Toast } from 'react-vant';
import { ArrowLeft } from '@react-vant/icons';
import { testApiKey } from '../../../utils/llm';

const AISettings: React.FC = () => {
  const navigate = useNavigate();
  const [deepseek, setDeepseek] = useState(localStorage.getItem('greenly_deepseek_key') || '');
  const [kimi, setKimi] = useState(localStorage.getItem('greenly_kimi_key') || '');
  const [testing, setTesting] = useState<string | null>(null);

  const handleSave = () => {
    if (deepseek) localStorage.setItem('greenly_deepseek_key', deepseek);
    else localStorage.removeItem('greenly_deepseek_key');
    if (kimi) localStorage.setItem('greenly_kimi_key', kimi);
    else localStorage.removeItem('greenly_kimi_key');
    Toast.success('API Key 已保存');
  };

  const handleTest = async (model: string) => {
    const key = model === 'deepseek' ? deepseek : kimi;
    if (!key) { Toast.fail('请先输入 API Key'); return; }
    setTesting(model);
    const ok = await testApiKey(model, key);
    setTesting(null);
    if (ok) Toast.success(`${model === 'deepseek' ? 'DeepSeek' : 'Kimi'} 连接成功！`);
    else Toast.fail(`${model === 'deepseek' ? 'DeepSeek' : 'Kimi'} 连接失败，请检查 Key`);
  };

  return (
    <div style={{ padding: 16, paddingTop: 20, minHeight: '100vh', background: '#f7f8fa' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
        <Button size="small" icon={<ArrowLeft />} onClick={() => navigate('/ai')} style={{ flexShrink: 0 }}>返回</Button>
        <h2>AI 设置 ⚙️</h2>
      </div>

      <Card style={{ marginBottom: 16, borderRadius: 12 }}>
        <div style={{ padding: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 20 }}>🟢</span>
            <h3>DeepSeek API Key</h3>
          </div>
          <p style={{ color: '#999', fontSize: 12, marginBottom: 12 }}>用于 AI 聊天对话。在 <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noreferrer">platform.deepseek.com</a> 获取</p>
          <Field value={deepseek} onChange={setDeepseek} placeholder="sk-xxxxxxxxxxxxxxxx" type="password" />
          <div style={{ marginTop: 8 }}>
            <Button size="small" loading={testing === 'deepseek'} onClick={() => handleTest('deepseek')}>
              {testing === 'deepseek' ? '测试中...' : '🔍 测试连接'}
            </Button>
          </div>
        </div>
      </Card>

      <Card style={{ marginBottom: 16, borderRadius: 12 }}>
        <div style={{ padding: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 20 }}>🌙</span>
            <h3>Kimi API Key</h3>
          </div>
          <p style={{ color: '#999', fontSize: 12, marginBottom: 12 }}>用于植物图片识别。在 <a href="https://platform.moonshot.cn/console/api-keys" target="_blank" rel="noreferrer">platform.moonshot.cn</a> 获取</p>
          <Field value={kimi} onChange={setKimi} placeholder="sk-xxxxxxxxxxxxxxxx" type="password" />
          <div style={{ marginTop: 8 }}>
            <Button size="small" loading={testing === 'kimi'} onClick={() => handleTest('kimi')}>
              {testing === 'kimi' ? '测试中...' : '🔍 测试连接'}
            </Button>
          </div>
        </div>
      </Card>

      <Card style={{ borderRadius: 12, marginBottom: 16 }}>
        <div style={{ padding: 4 }}>
          <h3 style={{ marginBottom: 8 }}>💡 说明</h3>
          <ul style={{ color: '#666', fontSize: 13, lineHeight: 1.8, paddingLeft: 16 }}>
            <li>API Key 保存在浏览器本地，不会上传到服务器</li>
            <li>DeepSeek Key 用于 AI 聊天</li>
            <li>Kimi Key 用于植物图片识别</li>
            <li>至少配置一个 Key 才能使用对应 AI 功能</li>
            <li>未配置 Key 时使用项目内置 Key（如有）</li>
          </ul>
        </div>
      </Card>

      <Button type="primary" block round size="large" onClick={handleSave} style={{ marginTop: 8 }}>
        💾 保存配置
      </Button>
    </div>
  );
};

export default AISettings;
