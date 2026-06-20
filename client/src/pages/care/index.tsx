import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Tag, PullRefresh, Toast } from 'react-vant';
import { Plus } from '@react-vant/icons';
import { useCare } from '../../hooks';
import { CardSkeleton } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import s from './care.module.css';

const CarePage: React.FC = () => {
  const nav = useNavigate();
  const { plans, tasks, fetchAll, completeTask } = useCare() as any;
  const [loading, setLoading] = useState(true);
  const [checkin, setCheckin] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const token = localStorage.getItem('token') || '';

  const api = (url: string, opts?: any) => fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}${url}`, {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...opts?.headers },
    ...opts,
  }).then(r => r.json());

  const load = useCallback(async () => {
    setLoading(true);
    const [, cRes, sRes] = await Promise.all([
      fetchAll(),
      api('/care/checkin/status'),
      api('/stats'),
    ]);
    if (cRes.success) setCheckin(cRes.data);
    if (sRes.success) setStats(sRes.data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, []);

  const doCheckin = async () => {
    const res = await api('/care/checkin', { method: 'POST' });
    if (res.success) { Toast.success(`签到成功！连续 ${res.data.streak} 天 🔥`); load(); }
    else Toast.fail(res.message);
  };

  const pending = tasks?.filter((t: any) => !t.completed) || [];
  const done = tasks?.filter((t: any) => t.completed) || [];

  // 本月签到日历
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const today = now.getDate();
  const monthChecks = checkin?.monthChecks || [];

  return (
    <div className={s.page}>
      <div className={s.header}>
        <h2>养护计划</h2>
        <Button type="primary" size="small" icon={<Plus />} round onClick={() => nav('/care/add')}>添加任务</Button>
      </div>

      <PullRefresh onRefresh={load}>
        {loading ? <CardSkeleton count={3} /> : (
          <>
            {/* 签到卡片 */}
            <Card round className={s.checkinCard}>
              <div className={s.checkinTop}>
                <div>
                  <div className={s.checkinTitle}>每日签到</div>
                  <div className={s.checkinStreak}>连续 {checkin?.streak || 0} 天 🔥</div>
                </div>
                <Button type={checkin?.checkedIn ? 'default' : 'primary'} round onClick={doCheckin} disabled={checkin?.checkedIn} style={{ minWidth: 80 }}>
                  {checkin?.checkedIn ? '已签到 ✓' : '签到'}
                </Button>
              </div>
              <div className={s.calendar}>
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(d => {
                  const dateStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
                  const checked = monthChecks.includes(dateStr);
                  return (
                    <div key={d} className={`${s.calDay} ${checked ? s.calChecked : ''} ${d === today ? s.calToday : ''} ${d > today ? s.calFuture : ''}`}>
                      {d}
                    </div>
                  );
                })}
              </div>
              <div className={s.calLegend}>
                <span><span className={s.dotChecked} /> 已签</span>
                <span><span className={s.dotToday} /> 今天</span>
              </div>
            </Card>

            {/* 统计概览 */}
            {stats && (
              <Card round className={s.statsCard}>
                <div className={s.statsRow}>
                  <div className={s.statItem}><span className={s.statVal}>{stats.totalPlants}</span><span className={s.statLbl}>植物</span></div>
                  <div className={s.statItem}><span className={s.statVal}>{pending.length}</span><span className={s.statLbl}>待完成</span></div>
                  <div className={s.statItem}><span className={s.statVal}>{done.length}</span><span className={s.statLbl}>已完成</span></div>
                  <div className={s.statItem}><span className={s.statVal}>{stats.completionRate}%</span><span className={s.statLbl}>完成率</span></div>
                  <div className={s.statItem}><span className={s.statVal}>{stats.waterActions30d}</span><span className={s.statLbl}>30天浇水</span></div>
                </div>
              </Card>
            )}

            {(!tasks || tasks.length === 0) ? (
              <EmptyState emoji="💧" title="还没有养护任务" desc="添加任务，再也不会忘记浇水" actionText="添加任务" onAction={() => nav('/care/add')} />
            ) : (
              <>
                {pending.length > 0 && (
                  <Card round className={s.card} title="⏳ 待完成">
                    {pending.map((t: any) => (
                      <div key={t.id} className={s.task}>
                        <div className={s.taskLeft}>
                          <div className={s.taskTitle}>{t.title}</div>
                          <div className={s.taskMeta}>{new Date(t.dueDate).toLocaleDateString()} · {t.type === 'water' ? '浇水' : t.type === 'fertilize' ? '施肥' : '修剪'}</div>
                        </div>
                        <Button size="small" type="primary" round onClick={() => completeTask(t.id)}>完成</Button>
                      </div>
                    ))}
                  </Card>
                )}
                {done.length > 0 && (
                  <Card round className={s.card} title="✅ 已完成">
                    {done.slice(0, 5).map((t: any) => (
                      <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f3f4f6', fontSize: 14 }}>
                        <span style={{ color: '#6b7280' }}>{t.title}</span>
                        <Tag size="small" round>✓ {t.completedAt ? new Date(t.completedAt).toLocaleDateString() : ''}</Tag>
                      </div>
                    ))}
                  </Card>
                )}
              </>
            )}
          </>
        )}
      </PullRefresh>
    </div>
  );
};

export default CarePage;
