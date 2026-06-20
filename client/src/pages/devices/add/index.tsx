import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Field, Toast } from 'react-vant';

const deviceTypes = [
  { v: 'sensor', l: '传感器', icon: '📊', desc: '温湿度、光照、土壤传感器' },
  { v: 'irrigation', l: '灌溉设备', icon: '💧', desc: '自动浇水、滴灌系统' },
  { v: 'light', l: '补光灯', icon: '💡', desc: '植物生长补光灯具' },
  { v: 'fan', l: '风机', icon: '🌀', desc: '通风、降温设备' },
  { v: 'heater', l: '加热器', icon: '🔥', desc: '温室加热保温设备' },
  { v: 'camera', l: '摄像头', icon: '📹', desc: '远程监控设备' },
  { v: 'other', l: '其他', icon: '📦', desc: '其他自定义设备' },
];

const DeviceAdd: React.FC = () => {
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [type, setType] = useState('sensor');
  const [location, setLocation] = useState('');
  const [model, setModel] = useState('');
  const token = localStorage.getItem('token') || '';

  const save = async () => {
    if (!name) { Toast.fail('请输入设备名称'); return; }
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}/devices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name, type, location, model }),
      });
      const d = await res.json();
      if (d.success) { Toast.success('设备已添加'); nav('/devices'); }
      else Toast.fail(d.message);
    } catch { Toast.fail('添加失败'); }
  };

  return (
    <div style={{ padding: '24px 32px', maxWidth: 700, margin: '0 auto', minHeight: '100vh' }}>
      <span style={{ color: '#4ade80', cursor: 'pointer', fontSize: 14, fontWeight: 500 }} onClick={() => nav('/devices')}>← 返回设备列表</span>
      <h2 style={{ margin: '12px 0 20px', fontSize: 24, fontWeight: 700 }}>添加设备</h2>
      <Card round style={{ borderRadius: 12, border: '1px solid #e5e7eb' }}>
        <div style={{ padding: '14px 16px' }}>
          <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 10, color: '#111827' }}>设备类型</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {deviceTypes.map(dt => (
              <div key={dt.v} onClick={() => setType(dt.v)} style={{
                padding: '12px', borderRadius: 10, cursor: 'pointer', border: `2px solid ${type === dt.v ? '#4ade80' : '#e5e7eb'}`,
                background: type === dt.v ? '#f0fdf4' : '#fff', transition: 'all 0.2s',
              }}>
                <span style={{ fontSize: 20 }}>{dt.icon}</span>
                <div style={{ fontWeight: 600, fontSize: 13, marginTop: 4 }}>{dt.l}</div>
                <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>{dt.desc}</div>
              </div>
            ))}
          </div>
        </div>
        <Field label="设备名称" value={name} onChange={setName} placeholder="如：温室温湿度传感器" />
        <Field label="设备型号" value={model} onChange={setModel} placeholder="如：DHT22" />
        <Field label="安装位置" value={location} onChange={setLocation} placeholder="如：一号温室东区" />
        <div style={{ padding: 16 }}>
          <Button type="primary" block round onClick={save}>添加设备</Button>
        </div>
      </Card>
    </div>
  );
};

export default DeviceAdd;
