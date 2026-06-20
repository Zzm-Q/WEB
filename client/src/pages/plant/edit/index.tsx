import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Field, Toast, Image } from 'react-vant';
import { usePlant } from '../../../hooks';
import { getImageUrl } from '../../../utils/image';
import s from '../add/add.module.css';

const PlantEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentPlant, fetchPlantById, updatePlant } = usePlant();
  const [form, setForm] = useState({ name: '', species: '', location: '', wateringFrequency: '7', notes: '', description: '', careLevel: 'easy', lightNeeds: 'medium', waterNeeds: 'medium' });
  const [image, setImage] = useState('');

  useEffect(() => { if (id) fetchPlantById(id); }, [id]);

  useEffect(() => {
    if (currentPlant) {
      setForm({
        name: currentPlant.name || '', species: currentPlant.species || '', location: currentPlant.location || '',
        wateringFrequency: String(currentPlant.wateringFrequency || 7), notes: currentPlant.notes || '',
        description: currentPlant.description || '', careLevel: currentPlant.careLevel || 'easy',
        lightNeeds: currentPlant.lightNeeds || 'medium', waterNeeds: currentPlant.waterNeeds || 'medium',
      });
      setImage(currentPlant.image || '');
    }
  }, [currentPlant]);

  const set = (k: string) => (v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleUpload = async (file: File) => {
    const fd = new FormData(); fd.append('file', file);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}/upload`, {
        method: 'POST', headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }, body: fd,
      });
      const d = await res.json();
      if (d.success) setImage(d.data.url);
    } catch { Toast.fail('上传失败'); }
  };

  const save = async () => {
    if (!id) return;
    try {
      await updatePlant(id, { ...form, wateringFrequency: +form.wateringFrequency, image: image || undefined });
      Toast.success('更新成功');
      navigate(`/plants/${id}`);
    } catch (e: any) { Toast.fail(e.message); }
  };

  return (
    <div className={s.page}>
      <h2 className={s.title}>✏️ 编辑植物</h2>
      <Card round className={s.card}>
        <div className={s.imageUpload} onClick={() => document.getElementById('editImageInput')?.click()}>
          {image ? <Image src={getImageUrl(image)} width="100%" height={160} fit="cover" radius={8} /> : <div className={s.uploadPlaceholder}><span>📷</span><p>更换照片</p></div>}
          <input id="editImageInput" type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f); }} />
        </div>
        <Field label="名称 *" value={form.name} onChange={set('name')} placeholder="植物名称" />
        <Field label="品种" value={form.species} onChange={set('species')} placeholder="植物品种" />
        <Field label="位置" value={form.location} onChange={set('location')} placeholder="摆放位置" />
        <Field label="浇水(天/次)" value={form.wateringFrequency} onChange={set('wateringFrequency')} type="number" />
        <Field label="描述" value={form.description} onChange={set('description')} placeholder="植物特征描述" />
        <Field label="备注" value={form.notes} onChange={set('notes')} placeholder="养护笔记" />
        <div style={{ padding: '8px 16px' }}>
          <p style={{ fontSize: 13, color: '#999', marginBottom: 8 }}>养护信息</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <select value={form.careLevel} onChange={e => set('careLevel')(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 6, border: '1px solid #ddd' }}>
              <option value="easy">养护：简单</option><option value="medium">中等</option><option value="hard">困难</option>
            </select>
            <select value={form.lightNeeds} onChange={e => set('lightNeeds')(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 6, border: '1px solid #ddd' }}>
              <option value="low">光照：低</option><option value="medium">中</option><option value="high">高</option>
            </select>
            <select value={form.waterNeeds} onChange={e => set('waterNeeds')(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 6, border: '1px solid #ddd' }}>
              <option value="low">水分：低</option><option value="medium">中</option><option value="high">高</option>
            </select>
          </div>
        </div>
        <div style={{ padding: 16, display: 'flex', gap: 8 }}>
          <Button type="primary" block round onClick={save}>💾 保存修改</Button>
        </div>
      </Card>
    </div>
  );
};

export default PlantEdit;
