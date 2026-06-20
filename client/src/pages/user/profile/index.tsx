import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Toast } from 'react-vant';
import { useAuth, usePlant, useCare } from '../../../hooks';
import { useStore } from '../../../store';
import { getImageUrl } from '../../../utils/image';
import s from './profile.module.css';

const UserProfile: React.FC = () => {
  const nav = useNavigate();
  const { user, isAuth, logout } = useAuth() as any;
  const { plants } = usePlant();
  const { tasks } = useCare() as any;
  const [uploading, setUploading] = useState(false);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (isAuth) {
      fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}/achievements`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      }).then(r => r.json()).then(d => { if (d.success) { setAchievements(d.data.achievements || []); setStreak(d.data.streak || 0); } });
    }
  }, [isAuth]);

  const handleAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setUploading(true);
    const fd = new FormData(); fd.append('file', f);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}/upload`, { method: 'POST', headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }, body: fd });
      const d = await res.json();
      if (d.success) { useStore.getState().user.avatar = d.data.url; Toast.success('头像已更新'); }
    } catch { Toast.fail('上传失败'); }
    setUploading(false);
  };

  if (!isAuth) return <div className={s.nologin}>请先登录</div>;

  const done = tasks?.filter((t: any) => t.completed)?.length || 0;
  const all = tasks?.length || 0;

  return (
    <div className={s.page}>
      <div className={s.banner}>
        <div className={s.avatarWrap} onClick={() => document.getElementById('avatarInput')?.click()}>
          {user?.avatar ? <img src={getImageUrl(user.avatar)} alt="" className={s.avatarImg} /> : <span className={s.avatarPlaceholder}>👤</span>}
          <span className={s.avatarHint}>{uploading ? '...' : '📷'}</span>
          <input id="avatarInput" type="file" accept="image/*" hidden onChange={handleAvatar} />
        </div>
        <h2 className={s.name}>{user?.name}</h2>
        <p className={s.email}>{user?.email}</p>
        {streak > 0 && <p style={{ fontSize: 14, opacity: 0.9, marginTop: 4 }}>🔥 连续养护 {streak} 天</p>}
      </div>

      <div className={s.statsGrid}>
        <Card round className={s.statCard}><span className={s.statNum}>{plants?.length || 0}</span><span className={s.statLabel}>植物</span></Card>
        <Card round className={s.statCard}><span className={s.statNum}>{done}</span><span className={s.statLabel}>已完成</span></Card>
        <Card round className={s.statCard}><span className={s.statNum}>{all - done}</span><span className={s.statLabel}>待完成</span></Card>
      </div>

      {achievements.length > 0 && (
        <Card round className={s.section} title="🏆 成就徽章">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {achievements.map((a: any) => (
              <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#f8faf8', padding: '8px 14px', borderRadius: 12, fontSize: 13 }}>
                <span style={{ fontSize: 18 }}>{a.icon}</span>
                <div>
                  <div style={{ fontWeight: 600, color: '#1a1a2e' }}>{a.title}</div>
                  <div style={{ fontSize: 11, color: '#8a9b8e' }}>{a.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card round className={s.section} onClick={() => nav('/membership')} style={{ cursor: 'pointer' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>会员方案</div>
            <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>当前：免费版 · 点击查看全部方案</div>
          </div>
          <span style={{ color: '#f59e0b', fontWeight: 600 }}>升级 →</span>
        </div>
      </Card>

      <Card round className={s.infoCard}>
        <div className={s.infoRow}><span>📅 加入时间</span><span>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</span></div>
        <div className={s.infoRow}><span>🔄 最后更新</span><span>{user?.updatedAt ? new Date(user.updatedAt).toLocaleDateString() : '-'}</span></div>
      </Card>

      <div style={{ padding: '0 12px' }}>
        <Button block round type="danger" size="large" onClick={logout} style={{ marginTop: 8 }}>退出登录</Button>
      </div>
    </div>
  );
};

export default UserProfile;
