import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Tag, PullRefresh, Toast } from 'react-vant';
import { Plus } from '@react-vant/icons';
import { CardSkeleton } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import s from './devices.module.css';

const typeLabels: any = { sensor: '传感器', irrigation: '灌溉', light: '补光灯', fan: '风机', heater: '加热器', camera: '摄像头', other: '其他' };
const statusLabels: any = { online: '在线', offline: '离线', error: '故障' };
const statusColors: any = { online: '#22c55e', offline: '#6b7280', error: '#ef4444' };

const Devices: React.FC = () => {
  const nav = useNavigate();
  const [devices, setDevices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const token = localStorage.getItem('token') || '';

  const api = (url: string, opts?: any) => fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}${url}`, {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...opts?.headers },
    ...opts,
  }).then(r => r.json());

  const load = useCallback(async () => {
    setLoading(true);
    const [dRes, sRes] = await Promise.all([
      api('/devices'),
      api('/stats'),
    ]);
    if (dRes.success) setDevices(dRes.data);
    if (sRes.success) setStats(sRes.data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, []);

  const del = async (id: string) => {
    if (!confirm('确定删除此设备？')) return;
    await api(`/devices/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className={s.page}>
      <div className={s.header}>
        <h2>设备管理</h2>
        <Button type="primary" size="small" icon={<Plus />} round onClick={() => nav('/devices/add')}>添加设备</Button>
      </div>
      <p className={s.subtitle}>智能农业设备管理，为未来物联网扩展做准备</p>

      <PullRefresh onRefresh={load}>
        {loading ? <CardSkeleton count={3} /> : devices.length === 0 ? (
          <EmptyState emoji="📡" title="暂无设备" desc="添加你的第一个智能农业设备" actionText="添加设备" onAction={() => nav('/devices/add')} />
        ) : (
          <div className={s.grid}>
            {devices.map((d: any) => (
              <Card key={d.id} round className={s.card} onClick={() => nav(`/devices/${d.id}`)}>
                <div className={s.cardHead}>
                  <div className={s.deviceIcon}>{typeLabels[d.type] === '灌溉' ? '💧' : typeLabels[d.type] === '传感器' ? '📊' : typeLabels[d.type] === '补光灯' ? '💡' : typeLabels[d.type] === '风机' ? '🌀' : typeLabels[d.type] === '加热器' ? '🔥' : typeLabels[d.type] === '摄像头' ? '📹' : '📦'}</div>
                  <div>
                    <div className={s.deviceName}>{d.name}</div>
                    <div className={s.deviceType}>{typeLabels[d.type] || d.type} · {d.model || '未知型号'}</div>
                  </div>
                  <div style={{ marginLeft: 'auto' }}>
                    <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: statusColors[d.status], marginRight: 4 }} />
                    <span style={{ fontSize: 12, color: statusColors[d.status], fontWeight: 600 }}>{statusLabels[d.status]}</span>
                  </div>
                </div>
                <div className={s.cardInfo}>
                  <span>📍 {d.location || '未设置位置'}</span>
                  <span>🕐 {d.lastActive ? new Date(d.lastActive).toLocaleString() : '从未活跃'}</span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </PullRefresh>
    </div>
  );
};

export default Devices;
