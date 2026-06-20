import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Field, Toast } from 'react-vant';
import { getImageUrl } from '../../../utils/image';

const ForumNew: React.FC = () => {
  const nav = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tag, setTag] = useState('share');
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const token = localStorage.getItem('token');
  if (!token) { nav('/forum'); return null; }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    for (const f of Array.from(files)) {
      const fd = new FormData(); fd.append('file', f);
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}/upload`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd });
        const d = await res.json();
        if (d.success) setImages(prev => [...prev, d.data.url]);
      } catch {}
    }
    setUploading(false);
  };

  const publish = async () => {
    if (!title) { Toast.fail('请输入标题'); return; }
    if (!content) { Toast.fail('请输入内容'); return; }
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}/forum/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title, content, tag, images }),
      });
      const d = await res.json();
      if (d.success) { Toast.success('发布成功'); nav(`/forum/${d.data.id}`); }
      else Toast.fail(d.message);
    } catch { Toast.fail('发布失败'); }
  };

  const tags = [
    { v: 'share', l: '💡 经验分享', color: '#2196F3' },
    { v: 'question', l: '❓ 养护求助', color: '#F44336' },
    { v: 'care', l: '📸 植物晒图', color: '#4CAF50' },
    { v: 'other', l: '💬 其他', color: '#9E9E9E' },
  ];

  return (
    <div style={{ padding: 16, paddingTop: 20, minHeight: '100vh', background: '#fafafa' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <span style={{ fontSize: 16, color: '#4CAF50', cursor: 'pointer' }} onClick={() => nav('/forum')}>← 返回</span>
        <h2>发布帖子</h2>
        <div style={{ width: 50 }} />
      </div>

      <Card round style={{ borderRadius: 12 }}>
        <div style={{ display: 'flex', gap: 6, padding: '12px 16px', flexWrap: 'wrap' }}>
          {tags.map(t => (
            <span key={t.v} onClick={() => setTag(t.v)} style={{
              padding: '8px 16px', borderRadius: 20, cursor: 'pointer', fontSize: 13, border: `2px solid ${tag === t.v ? t.color : '#e0e0e0'}`,
              background: tag === t.v ? `${t.color}15` : '#fff', color: tag === t.v ? t.color : '#666', fontWeight: tag === t.v ? 600 : 400,
            }}>{t.l}</span>
          ))}
        </div>
        <Field label="标题" value={title} onChange={setTitle} placeholder="给你的帖子起个标题..." />
        <div style={{ padding: '0 16px 12px' }}>
          <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="分享你的养护经验、植物美图，或向社区求助..."
            style={{ width: '100%', minHeight: 160, padding: 12, border: '1.5px solid #e0e0e0', borderRadius: 8, fontSize: 14, lineHeight: 1.6, resize: 'vertical', outline: 'none' }} />
        </div>
        <div style={{ padding: '0 16px 12px' }}>
          <input type="file" accept="image/*" multiple onChange={handleUpload} />
          {uploading && <span style={{ fontSize: 12, color: '#999' }}>上传中...</span>}
          {images.length > 0 && (
            <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
              {images.map((img, i) => <img key={i} src={img} alt="" style={{ width: 60, height: 60, borderRadius: 6, objectFit: 'cover' }} />)}
            </div>
          )}
        </div>
        <div style={{ padding: 16 }}>
          <Button type="primary" block round size="large" onClick={publish} disabled={uploading}>📝 发布帖子</Button>
        </div>
      </Card>
    </div>
  );
};

export default ForumNew;
