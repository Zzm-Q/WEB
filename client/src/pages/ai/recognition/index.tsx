import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Image } from 'react-vant';
import { PhotoO, ArrowLeft } from '@react-vant/icons';
import { useAI } from '../../../hooks';

const PlantRecognition: React.FC = () => {
  const navigate = useNavigate();
  const { recognizePlant } = useAI() as any;
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { alert('请选择图片文件'); return; }
    if (file.size > 10 * 1024 * 1024) { alert('图片不超过10MB'); return; }
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleRecognize = async () => {
    if (!preview) { alert('请先上传图片'); return; }
    setLoading(true);
    try {
      const file = fileRef.current?.files?.[0];
      const res = await recognizePlant(file || preview);
      if (res.success) setResult(res.data);
      else alert(res.error);
    } catch (e: any) { alert(e.message); }
    setLoading(false);
  };

  return (
    <div style={{ padding: 16, paddingTop: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <Button size="small" icon={<ArrowLeft />} onClick={() => navigate('/ai')}>返回</Button>
        <h2>植物识别 🔍</h2>
      </div>

      <Card style={{ marginBottom: 16 }}>
        {!preview ? (
          <div onClick={() => fileRef.current?.click()} style={{ textAlign: 'center', padding: 40, cursor: 'pointer' }}>
            <PhotoO style={{ fontSize: 48, color: '#4CAF50' }} />
            <p style={{ marginTop: 8, color: '#666' }}>点击上传植物照片</p>
            <p style={{ fontSize: 12, color: '#999' }}>支持 JPG、PNG，不超过 10MB</p>
          </div>
        ) : (
          <div>
            <Image src={preview} fit="cover" width="100%" height={200} radius={8} />
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <Button block type="primary" loading={loading} onClick={handleRecognize}>{loading ? '识别中...' : '开始识别'}</Button>
              <Button block plain onClick={() => { setPreview(''); setResult(null); }}>重新选择</Button>
            </div>
          </div>
        )}
        <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
      </Card>

      {result && (
        <Card>
          <h3 style={{ marginBottom: 12 }}>🌿 {result.plantName}</h3>
          <p style={{ color: '#999', marginBottom: 8 }}>{result.species} · 置信度 {(result.confidence * 100).toFixed(1)}%</p>
          {result.careTips?.length > 0 && (
            <div>
              <h4 style={{ marginBottom: 8 }}>养护建议</h4>
              {result.careTips.map((tip: string, i: number) => <p key={i} style={{ color: '#666', marginBottom: 4 }}>• {tip}</p>)}
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

export default PlantRecognition;
