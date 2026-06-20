import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Tag, Image } from 'react-vant';
import { usePlant } from '../../../hooks';
import { useStore } from '../../../store';
import { getImageUrl } from '../../../utils/image';
import s from './detail.module.css';

const PlantDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { currentPlant, fetchPlantById, deletePlant, waterPlant } = usePlant();
  const { generatePlan } = useStore() as any;

  useEffect(() => { if (id) fetchPlantById(id); }, [id]);

  const p = currentPlant;
  if (!p) return <div className={s.loading}>加载中...</div>;

  const labels: any = { easy: '简单 🌱', medium: '中等 🌿', hard: '困难 🌳', low: '低 ☁️', medium2: '中等 🌤️', high: '高 ☀️' };
  const statusLabel: any = { healthy: '健康 💚', needs_care: '需要养护 🟡', sick: '生病 🔴' };

  return (
    <div className={s.page}>
      <div className={s.hero}>
        {p.image ? <Image src={getImageUrl(p.image)} width="100%" height={200} fit="cover" radius={0} /> : <div className={s.heroPlaceholder}>🌿</div>}
        <div className={s.heroOverlay}>
          <h2 className={s.plantName}>{p.name}</h2>
          <p className={s.plantSpecies}>{p.species}</p>
          <Tag type={p.status === 'healthy' ? 'success' : p.status === 'needs_care' ? 'warning' : 'danger'} size="medium" round>{statusLabel[p.status]}</Tag>
        </div>
      </div>

      <div className={s.content}>
        <Card round className={s.card}>
          <h3 className={s.sectionTitle}>📋 基本信息</h3>
          <div className={s.infoGrid}>
            <div className={s.infoItem}><span className={s.label}>位置</span><span>{p.location || '未设置'}</span></div>
            <div className={s.infoItem}><span className={s.label}>浇水频率</span><span>{p.wateringFrequency} 天/次</span></div>
            <div className={s.infoItem}><span className={s.label}>上次浇水</span><span>{new Date(p.lastWatered).toLocaleDateString()}</span></div>
            <div className={s.infoItem}><span className={s.label}>下次浇水</span><span>{p.nextWatering ? new Date(p.nextWatering).toLocaleDateString() : '-'}</span></div>
            <div className={s.infoItem}><span className={s.label}>养护难度</span><span>{labels[p.careLevel]}</span></div>
            <div className={s.infoItem}><span className={s.label}>光照需求</span><span>{labels[p.lightNeeds]}</span></div>
            <div className={s.infoItem}><span className={s.label}>水分需求</span><span>{labels[p.waterNeeds]}</span></div>
            <div className={s.infoItem}><span className={s.label}>健康状态</span><span>{p.health}</span></div>
          </div>
        </Card>

        {p.description && (
          <Card round className={s.card}>
            <h3 className={s.sectionTitle}>📖 植物描述</h3>
            <p className={s.desc}>{p.description}</p>
          </Card>
        )}

        {p.careTips?.length > 0 && (
          <Card round className={s.card}>
            <h3 className={s.sectionTitle}>💡 养护建议</h3>
            {p.careTips.map((t: string, i: number) => <p key={i} className={s.tip}>• {t}</p>)}
          </Card>
        )}

        {p.notes && (
          <Card round className={s.card}>
            <h3 className={s.sectionTitle}>📝 备注</h3>
            <p className={s.desc}>{p.notes}</p>
          </Card>
        )}

        <div className={s.actions}>
          <Button type="primary" block round size="large" onClick={() => waterPlant(p.id)} style={{ marginBottom: 8 }}>💧 浇水</Button>
          <Button block round onClick={() => { if (id) generatePlan(id).then(() => nav('/care')).catch((e: any) => alert(e.message)); }} style={{ marginBottom: 8 }}>📅 生成养护计划</Button>
          <Button block round icon={<span>🌱</span>} onClick={() => nav(`/plants/${id}/growth`)} style={{ marginBottom: 8 }}>📸 生长记录</Button>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button block plain round onClick={() => nav(`/plants/edit/${p.id}`)}>✏️ 编辑</Button>
            <Button block plain round type="danger" onClick={() => { if (confirm('确定删除？')) deletePlant(p.id).then(() => nav('/plants')); }}>🗑 删除</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlantDetail;
