import React, { useEffect, useState, useMemo } from 'react';
import { Card, Empty, Search, Tag, Toast } from 'react-vant';
import { useNavigate } from 'react-router-dom';
import s from './encyclopedia.module.css';

const Encyclopedia: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState<any>(null);
  const nav = useNavigate();

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}/encyclopedia?pageSize=100`)
      .then(r => r.json()).then(d => { if (d.success) setItems(d.data.data); }).catch(() => {});
  }, []);

  const levels: any = { easy: '简单', medium: '中等', hard: '困难' };
  const filtered = useMemo(() => {
    let list = items;
    if (search) list = list.filter((e: any) => e.name.includes(search) || e.species.includes(search));
    if (filter !== 'all') list = list.filter((e: any) => e.careLevel === filter);
    return list;
  }, [items, search, filter]);

  if (selected) {
    return (
      <div className={s.detailPage}>
        <div className={s.detailHeader}>
          <span className={s.backBtn} onClick={() => setSelected(null)}>← 返回</span>
          <h2>{selected.name}</h2>
          <p>{selected.species}</p>
          <div style={{ marginTop: 8, display: 'flex', gap: 6 }}>
            <Tag type="primary" size="small" round>养护 {levels[selected.careLevel]}</Tag>
            <Tag type="warning" size="small" round>光照 {levels[selected.lightNeeds]}</Tag>
            <Tag type="success" size="small" round>水分 {levels[selected.waterNeeds]}</Tag>
          </div>
        </div>
        <div className={s.detailContent}>
          <Card round><h3 style={{ marginBottom: 8 }}>📖 简介</h3><p style={{ color: '#555', lineHeight: 1.7 }}>{selected.description}</p></Card>
          {selected.careTips?.length > 0 && (
            <Card round style={{ marginTop: 12 }}>
              <h3 style={{ marginBottom: 8 }}>💡 养护技巧</h3>
              {selected.careTips.map((t: string, i: number) => <p key={i} style={{ color: '#555', marginBottom: 6 }}>• {t}</p>)}
            </Card>
          )}
          <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
            <div style={{ flex: 1 }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={s.page}>
      <h2 className={s.title}>📚 植物百科</h2>
      <p className={s.subtitle}>{items.length} 种植物，持续更新中</p>
      <Search value={search} onChange={setSearch} placeholder="搜索植物..." shape="round" style={{ marginBottom: 12 }} />
      <div className={s.filter}>
        {[{ v: 'all', l: '全部' }, { v: 'easy', l: '简单' }, { v: 'medium', l: '中等' }, { v: 'hard', l: '困难' }].map(f => (
          <Tag key={f.v} type={filter === f.v ? 'primary' : 'default'} round size="medium" onClick={() => setFilter(f.v)} style={{ cursor: 'pointer' }}>{f.l}</Tag>
        ))}
      </div>
      {filtered.length === 0 ? <Empty description="没有找到" /> : (
        <div className={s.grid}>
          {filtered.map((e: any) => (
            <Card key={e.id} round className={s.card} onClick={() => setSelected(e)}>
              <div className={s.cardImg}><span className={s.cardEmoji}>🌿</span></div>
              <div className={s.cardBody}>
                <div className={s.cardName}>{e.name}</div>
                <div className={s.cardSpecies}>{e.species}</div>
                <div style={{ marginTop: 4, display: 'flex', gap: 4 }}>
                  <Tag size="small" color="#4CAF50" textColor="#fff" round>{levels[e.careLevel]}</Tag>
                  <Tag size="small" color="#FF9800" textColor="#fff" round>{levels[e.lightNeeds]}光</Tag>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Encyclopedia;
