import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Toast } from 'react-vant';
import { useAuth } from '../../hooks';
import s from './stats.module.css';

const Stats: React.FC = () => {
  const { isAuth } = useAuth() as any;
  const nav = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuth) return;
    fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}/stats`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    }).then(r => r.json()).then(d => {
      if (d.success) setStats(d.data);
      else Toast.fail(d.message);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [isAuth]);

  if (!isAuth) return <div style={{ padding: 80, textAlign: 'center', color: '#999' }}>请先登录</div>;
  if (loading) return <div style={{ padding: 80, textAlign: 'center', color: '#999' }}>加载中...</div>;
  if (!stats) return null;

  const hd = stats.healthDistribution || {};
  const maxH = Math.max(hd.healthy || 0, hd.needs_care || 0, hd.sick || 0, 1);

  return (
    <div className={s.page}>
      <h2 className={s.title}>📊 数据统计</h2>

      <div className={s.numGrid}>
        <Card round className={s.numCard}><span className={s.num}>{stats.totalPlants}</span><span className={s.numLabel}>植物总数</span></Card>
        <Card round className={s.numCard}><span className={s.num}>{stats.completedTasks}</span><span className={s.numLabel}>已完成任务</span></Card>
        <Card round className={s.numCard}><span className={s.num}>{stats.completionRate}%</span><span className={s.numLabel}>完成率</span></Card>
        <Card round className={s.numCard}><span className={s.num}>{stats.careDaysThisMonth}</span><span className={s.numLabel}>本月养护天数</span></Card>
      </div>

      <Card round className={s.chartCard}>
        <h3 className={s.chartTitle}>🌿 植物健康分布</h3>
        <div className={s.barWrap}>
          {[{ label: '健康', value: hd.healthy || 0, color: '#4CAF50' }, { label: '需养护', value: hd.needs_care || 0, color: '#FF9800' }, { label: '生病', value: hd.sick || 0, color: '#F44336' }].map(b => (
            <div key={b.label} className={s.barRow}>
              <span className={s.barLabel}>{b.label}</span>
              <div className={s.barTrack}><div className={s.barFill} style={{ width: `${(b.value / maxH) * 100}%`, background: b.color }} /></div>
              <span className={s.barNum}>{b.value}</span>
            </div>
          ))}
        </div>
      </Card>

      <div className={s.grid2}>
        <Card round style={{ flex: 1 }}>
          <div style={{ textAlign: 'center', padding: 8 }}>
            <span style={{ display: 'block', fontSize: 32 }}>💧</span>
            <span style={{ display: 'block', fontSize: 22, fontWeight: 700, color: '#2196F3' }}>{stats.waterActions30d}</span>
            <span style={{ fontSize: 12, color: '#999' }}>近30天浇水</span>
          </div>
        </Card>
        <Card round style={{ flex: 1 }}>
          <div style={{ textAlign: 'center', padding: 8 }}>
            <span style={{ display: 'block', fontSize: 32 }}>{stats.overdueTasks > 0 ? '⚠️' : '✅'}</span>
            <span style={{ display: 'block', fontSize: 22, fontWeight: 700, color: stats.overdueTasks > 0 ? '#F44336' : '#4CAF50' }}>{stats.overdueTasks}</span>
            <span style={{ fontSize: 12, color: '#999' }}>逾期任务</span>
          </div>
        </Card>
        <Card round style={{ flex: 1 }}>
          <div style={{ textAlign: 'center', padding: 8 }}>
            <span style={{ display: 'block', fontSize: 32 }}>📋</span>
            <span style={{ display: 'block', fontSize: 22, fontWeight: 700, color: '#9C27B0' }}>{stats.totalRecords}</span>
            <span style={{ fontSize: 12, color: '#999' }}>总记录</span>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Stats;
