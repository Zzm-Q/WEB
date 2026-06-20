import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Tag, Search, PullRefresh } from 'react-vant';
import { Plus } from '@react-vant/icons';
import { usePlant } from '../../../hooks';
import { getImageUrl } from '../../../utils/image';
import { CardSkeleton } from '../../../components/common/Skeleton';
import EmptyState from '../../../components/common/EmptyState';
import s from './list.module.css';

const PlantList: React.FC = () => {
  const nav = useNavigate();
  const { plants, fetchPlants } = usePlant();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'healthy' | 'needs_care'>('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    await fetchPlants();
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    let list = plants || [];
    if (search) list = list.filter((p: any) => p.name.includes(search) || p.species.includes(search));
    if (filter !== 'all') list = list.filter((p: any) => p.status === filter);
    return list;
  }, [plants, search, filter]);

  const labels: any = { healthy: '健康 💚', needs_care: '需养护 🟡', sick: '生病 🔴' };

  return (
    <div className={s.page}>
      <div className={s.header}>
        <h2>🌿 我的植物</h2>
        <Button type="primary" size="small" icon={<Plus />} round onClick={() => nav('/plants/add')}>添加</Button>
      </div>

      <Search value={search} onChange={setSearch} placeholder="搜索植物..." shape="round" style={{ marginBottom: 12 }} />

      <div className={s.filter}>
        {['all', 'healthy', 'needs_care'].map(f => (
          <Tag key={f} type={filter === f ? 'primary' : 'default'} size="medium" round onClick={() => setFilter(f as any)} style={{ cursor: 'pointer' }}>
            {f === 'all' ? '全部' : f === 'healthy' ? '健康' : '需要养护'}
          </Tag>
        ))}
      </div>

      <PullRefresh onRefresh={load}>
        {loading ? <CardSkeleton count={4} /> :
          filtered.length === 0 ? (
            <EmptyState
              image="/images/empty-plant.svg"
              emoji="🪴"
              title={search ? '没有找到匹配的植物' : '还没有添加植物'}
              desc={search ? '换个关键词试试' : '点击下方按钮添加你的第一株植物吧'}
              actionText={search ? undefined : '添加植物'}
              onAction={search ? undefined : () => nav('/plants/add')}
            />
          ) : (
            <div className={s.grid}>
              {filtered.map((p: any) => (
                <Card key={p.id} round className={s.card} onClick={() => nav(`/plants/${p.id}`)}>
                  <div className={s.cardImage}>
                    {p.image ? <img src={getImageUrl(p.image)} alt={p.name} className={s.img} /> : <span className={s.icon}>🌱</span>}
                  </div>
                  <div className={s.cardBody}>
                    <div className={s.cardTitle}>{p.name}</div>
                    <div className={s.cardSub}>{p.species} · {p.location}</div>
                  </div>
                  <div className={s.cardFooter}>
                    <Tag type={p.status === 'healthy' ? 'success' : 'warning'} size="small" round>{labels[p.status]}</Tag>
                  </div>
                </Card>
              ))}
            </div>
          )}
      </PullRefresh>
    </div>
  );
};

export default PlantList;
