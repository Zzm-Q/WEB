import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Field, Toast } from 'react-vant';
import { useCare, usePlant } from '../../../hooks';
import s from './add.module.css';

const CareAdd: React.FC = () => {
  const nav = useNavigate();
  const { addTask } = useCare() as any;
  const { plants } = usePlant();
  const [plantId, setPlantId] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState('water');
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [priority, setPriority] = useState('medium');
  const [desc, setDesc] = useState('');

  const save = async () => {
    if (!plantId) { Toast.fail('请选择植物'); return; }
    if (!title) { Toast.fail('请输入任务标题'); return; }
    try {
      await addTask({ plantId, title, type, dueDate: new Date(dueDate).toISOString(), priority, description: desc });
      Toast.success('任务已添加');
      nav('/care');
    } catch (e: any) { Toast.fail(e.message); }
  };

  return (
    <div className={s.page}>
      <h2 className={s.title}>📋 添加养护任务</h2>
      <Card round className={s.card}>
        <div style={{ padding: '4px 16px' }}>
          <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, color: '#333' }}>选择植物</p>
          <select value={plantId} onChange={e => setPlantId(e.target.value)} style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #ddd', fontSize: 14 }}>
            <option value="">请选择...</option>
            {plants?.map((p: any) => <option key={p.id} value={p.id}>{p.name} ({p.species})</option>)}
          </select>
        </div>
        <Field label="任务标题 *" value={title} onChange={setTitle} placeholder="如：给绿萝浇水" />
        <div style={{ padding: '8px 16px' }}>
          <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, color: '#333' }}>任务类型</p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[{ v: 'water', l: '💧 浇水' }, { v: 'fertilize', l: '🧪 施肥' }, { v: 'prune', l: '✂️ 修剪' }, { v: 'repot', l: '🪴 换盆' }, { v: 'other', l: '📝 其他' }].map(t => (
              <span key={t.v} onClick={() => setType(t.v)} style={{ padding: '6px 14px', borderRadius: 20, cursor: 'pointer', border: `1.5px solid ${type === t.v ? '#4CAF50' : '#ddd'}`, background: type === t.v ? '#e8f5e9' : '#fff', color: type === t.v ? '#2e7d32' : '#666', fontSize: 13 }}>{t.l}</span>
            ))}
          </div>
        </div>
        <Field label="截止日期" value={dueDate} onChange={setDueDate} type="date" />
        <div style={{ padding: '8px 16px' }}>
          <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, color: '#333' }}>优先级</p>
          <div style={{ display: 'flex', gap: 8 }}>
            {[{ v: 'high', l: '🔴 高' }, { v: 'medium', l: '🟡 中' }, { v: 'low', l: '🟢 低' }].map(p => (
              <span key={p.v} onClick={() => setPriority(p.v)} style={{ padding: '8px 16px', borderRadius: 20, cursor: 'pointer', border: `1.5px solid ${priority === p.v ? '#4CAF50' : '#ddd'}`, background: priority === p.v ? '#e8f5e9' : '#fff', fontSize: 13, flex: 1, textAlign: 'center' }}>{p.l}</span>
            ))}
          </div>
        </div>
        <Field label="备注" value={desc} onChange={setDesc} placeholder="补充说明..." />
        <div style={{ padding: 16 }}>
          <Button type="primary" block round size="large" onClick={save}>💾 添加任务</Button>
        </div>
      </Card>
    </div>
  );
};

export default CareAdd;
