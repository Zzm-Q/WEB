import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Field, Toast, Image } from 'react-vant';
import { usePlant } from '../../../hooks';
import { getImageUrl } from '../../../utils/image';
import s from './growth.module.css';

const GrowthTimeline: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { currentPlant, fetchPlantById } = usePlant();
  const [records, setRecords] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [height, setHeight] = useState('');
  const [leafCount, setLeafCount] = useState('');
  const [note, setNote] = useState('');
  const [image, setImage] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => { if (id) { fetchPlantById(id); loadRecords(); } }, [id]);

  const api = (url: string, opts?: any) => fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}${url}`, {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}`, ...opts?.headers },
    ...opts,
  }).then(r => r.json());

  const loadRecords = () => api(`/growth/${id}`).then(d => { if (d.success) setRecords(d.data); });

  const handleUpload = async (file: File) => {
    setUploading(true);
    const fd = new FormData(); fd.append('file', file);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}/upload`, { method: 'POST', headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }, body: fd });
      const d = await res.json();
      if (d.success) setImage(d.data.url);
    } catch { Toast.fail('上传失败'); }
    setUploading(false);
  };

  const save = async () => {
    try {
      await api(`/growth/${id}`, {
        method: 'POST',
        body: JSON.stringify({ height: height ? +height : null, leafCount: leafCount ? +leafCount : null, notes: note, image: image || undefined }),
      });
      Toast.success('记录已添加');
      setShowForm(false); setHeight(''); setLeafCount(''); setNote(''); setImage('');
      loadRecords();
    } catch { Toast.fail('添加失败'); }
  };

  const p = currentPlant;
  return (
    <div className={s.page}>
      <div className={s.header}>
        <span className={s.back} onClick={() => nav(`/plants/${id}`)}>← 返回</span>
        <h2>🌱 {p?.name || '植物'} 生长记录</h2>
        <Button size="small" type="primary" round onClick={() => setShowForm(!showForm)}>{showForm ? '取消' : '+ 添加记录'}</Button>
      </div>

      {showForm && (
        <Card round className={s.form}>
          <div className={s.uploadBtn} onClick={() => document.getElementById('growthImgInput')?.click()}>
            {image ? <Image src={getImageUrl(image)} width="100%" height={120} fit="cover" radius={8} /> : <div className={s.uploadPlace}><span>📷</span><p>点击上传照片</p></div>}
            <input id="growthImgInput" type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f); }} />
          </div>
          {uploading && <p style={{ textAlign: 'center', color: '#999', marginTop: 4 }}>上传中...</p>}
          <Field label="高度(cm)" value={height} onChange={setHeight} type="number" placeholder="如：30.5" />
          <Field label="叶片数" value={leafCount} onChange={setLeafCount} type="number" placeholder="如：12" />
          <Field label="备注" value={note} onChange={setNote} placeholder="生长状态..." />
          <div style={{ padding: 16 }}><Button type="primary" block round onClick={save}>💾 保存记录</Button></div>
        </Card>
      )}

      {records.length === 0 ? (
        <Card round className={s.empty}><div style={{ textAlign: 'center', padding: 40, color: '#999' }}>📸<p>还没有生长记录，点击上方按钮添加</p></div></Card>
      ) : (
        <div className={s.timeline}>
          {records.map((r: any, i: number) => (
            <div key={r.id} className={s.item}>
              <div className={s.dot} />
              <Card round className={s.card}>
                {r.image && <Image src={getImageUrl(r.image)} width="100%" height={140} fit="cover" radius={8} style={{ marginBottom: 8 }} />}
                <div className={s.date}>{new Date(r.recordedAt).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                <div className={s.meta}>
                  {r.height != null && <span>📏 {r.height} cm</span>}
                  {r.leafCount != null && <span>🍃 {r.leafCount} 片叶</span>}
                </div>
                {r.notes && <p className={s.note}>{r.notes}</p>}
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GrowthTimeline;
