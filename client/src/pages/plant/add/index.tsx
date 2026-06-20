import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Field, Toast, Image, Uploader } from 'react-vant';
import { usePlant } from '../../../hooks';
import { getImageUrl } from '../../../utils/image';
import styles from './add.module.css';

const PlantAdd: React.FC = () => {
  const navigate = useNavigate();
  const { addPlant } = usePlant();
  const [form, setForm] = useState({ name: '', species: '', location: '', wateringFrequency: '7', notes: '', description: '', careLevel: 'easy', lightNeeds: 'medium', waterNeeds: 'medium' });
  const [image, setImage] = useState<string>('');
  const [uploading, setUploading] = useState(false);

  const set = (k: string) => (v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleUpload = async (file: File) => {
    setUploading(true);
    const fd = new FormData(); fd.append('file', file);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}/upload`, {
        method: 'POST', headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }, body: fd,
      });
      const d = await res.json();
      if (d.success) setImage(d.data.url);
      else Toast.fail(d.message);
    } catch { Toast.fail('上传失败'); }
    setUploading(false);
  };

  const save = async () => {
    if (!form.name) { Toast.fail('请输入植物名称'); return; }
    try {
      await addPlant({ ...form, wateringFrequency: +form.wateringFrequency, image: image || undefined });
      Toast.success('添加成功');
      navigate('/plants');
    } catch (e: any) { Toast.fail(e.message); }
  };

  return (
    <div className={styles.page}>
      <h2 className={styles.title}>🌿 添加植物</h2>
      <Card round className={styles.card}>
        <div className={styles.imageUpload} onClick={() => document.getElementById('plantImageInput')?.click()}>
          {image ? <Image src={getImageUrl(image)} width="100%" height={160} fit="cover" radius={8} /> : <div className={styles.uploadPlaceholder}><span>📷</span><p>点击上传植物照片</p></div>}
          <input id="plantImageInput" type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f); }} />
        </div>
        {uploading && <p style={{ textAlign: 'center', color: '#999' }}>上传中...</p>}
        <Field label="名称 *" value={form.name} onChange={set('name')} placeholder="如：绿萝" />
        <Field label="品种" value={form.species} onChange={set('species')} placeholder="如：绿萝属" />
        <Field label="位置" value={form.location} onChange={set('location')} placeholder="如：客厅" />
        <Field label="浇水(天/次)" value={form.wateringFrequency} onChange={set('wateringFrequency')} type="number" />
        <Field label="描述" value={form.description} onChange={set('description')} placeholder="植物的特征描述..." />
        <Field label="备注" value={form.notes} onChange={set('notes')} placeholder="养护笔记..." />
        <div style={{ padding: '8px 16px' }}>
          <p style={{ fontSize: 13, color: '#999', marginBottom: 8 }}>养护信息</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <select value={form.careLevel} onChange={e => set('careLevel')(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 6, border: '1px solid #ddd' }}>
              <option value="easy">养护：简单</option><option value="medium">养护：中等</option><option value="hard">养护：困难</option>
            </select>
            <select value={form.lightNeeds} onChange={e => set('lightNeeds')(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 6, border: '1px solid #ddd' }}>
              <option value="low">光照：低</option><option value="medium">光照：中等</option><option value="high">光照：高</option>
            </select>
            <select value={form.waterNeeds} onChange={e => set('waterNeeds')(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 6, border: '1px solid #ddd' }}>
              <option value="low">水分：低</option><option value="medium">水分：中等</option><option value="high">水分：高</option>
            </select>
          </div>
        </div>
        <div style={{ padding: 16, display: 'flex', gap: 8 }}>
          <Button type="primary" block round onClick={save}>💾 保存</Button>
        </div>
      </Card>
    </div>
  );
};

export default PlantAdd;
