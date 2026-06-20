import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Tag } from 'react-vant';
import { FlowerO, ServiceO, ChatO, Plus, ClockO, FireO } from '@react-vant/icons';
import { useAuth, usePlant, useCare } from '../../hooks';
import { getImageUrl } from '../../utils/image';
import { CardSkeleton } from '../../components/common/Skeleton';
import s from './home.module.css';

const Home: React.FC = () => {
  const nav = useNavigate();
  const { user, isAuth } = useAuth();
  const { plants, fetchPlants } = usePlant();
  const { todayTasks, overdueTasks, fetchAll } = useCare() as any;
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [password2, setPassword2] = useState('');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [achievements, setAchievements] = useState<any[]>([]);
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);
  const { login, register } = useAuth() as any;

  useEffect(() => {
    if (isAuth) {
      fetchPlants().then(() => fetchAll?.());
      fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}/achievements`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      }).then(r => r.json()).then(d => {
        if (d.success) { setAchievements(d.data.achievements || []); setStreak(d.data.streak || 0); }
      }).finally(() => setLoading(false));
    } else { setLoading(false); }
  }, [isAuth]);

  const handleAuth = async () => {
    try {
      if (mode === 'register' && password !== password2) { alert('两次密码不一致'); return; }
      if (mode === 'login') await login(email, password);
      else await register({ email, password, name });
      setShowLogin(false);
    } catch (e: any) { alert(e.response?.data?.message || e.message || '操作失败'); }
  };

  if (!isAuth) {
    return (
      <div className={s.authPage}>
        <div className={s.authHero}>
          <span className={s.authLogo}>🌱</span>
          <h1>小养</h1>
          <p>智能植物养护助手</p>
        </div>
        {showLogin ? (
          <Card round className={s.authCard}>
            <h3 style={{ textAlign: 'center', marginBottom: 16, fontSize: 18, fontWeight: 700 }}>{mode === 'login' ? '👋 欢迎回来' : '🎉 创建账号'}</h3>
            {mode === 'register' && <input className={s.input} placeholder="昵称" value={name} onChange={e => setName(e.target.value)} />}
            <input className={s.input} placeholder="邮箱" value={email} onChange={e => setEmail(e.target.value)} />
            <input className={s.input} type="password" placeholder="密码（至少8位）" value={password} onChange={e => setPassword(e.target.value)} />
            {mode === 'register' && <input className={s.input} type="password" placeholder="确认密码" value={password2} onChange={e => setPassword2(e.target.value)} />}
            <Button type="primary" block round size="large" onClick={handleAuth} style={{ marginBottom: 8, height: 48 }}>{mode === 'login' ? '登录' : '注册'}</Button>
            <Button block round plain onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? '没有账号？去注册' : '已有账号？去登录'}</Button>
          </Card>
        ) : (
          <div style={{ padding: '0 40px' }}>
            <Button type="primary" block round size="large" onClick={() => setShowLogin(true)} style={{ marginBottom: 12, height: 48 }}>登录</Button>
            <Button block round plain onClick={() => { setMode('register'); setShowLogin(true); }}>创建新账号</Button>
          </div>
        )}
      </div>
    );
  }

  if (loading) return <div className={s.page}><CardSkeleton count={3} /></div>;

  const tTasks = todayTasks?.() || [];
  const oTasks = overdueTasks?.() || [];
  const recentBadges = achievements.slice(0, 4);

  return (
    <div className={s.page}>
      <div className={s.greeting}>
        <div>
          <h2>你好，{user?.name || '园丁'} 👋</h2>
          <p>{tTasks.length > 0 ? `今天有 ${tTasks.length} 项养护任务` : streak > 0 ? `已连续养护 ${streak} 天 🔥` : '今天也要照顾好你的植物哦'}</p>
        </div>
        <div className={s.avatar} onClick={() => nav('/user')}>{user?.avatar ? <img src={getImageUrl(user.avatar)} alt="" className={s.avatarImg} /> : <span>👤</span>}</div>
      </div>

      {recentBadges.length > 0 && (
        <Card round className={s.achievementCard}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {recentBadges.map((a: any) => (
              <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#f8faf8', padding: '6px 12px', borderRadius: 20, fontSize: 13 }}>
                <span>{a.icon}</span>
                <span style={{ fontWeight: 600, color: '#1a1a2e' }}>{a.title}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {oTasks.length > 0 && (
        <Card round className={s.alertCard} onClick={() => nav('/care')}>
          <div className={s.alert}><FireO /> <span>{oTasks.length} 项任务已逾期，请及时处理</span></div>
        </Card>
      )}

      <div className={s.quickGrid}>
        <Card round className={s.quickCard} onClick={() => nav('/plants')}>
          <FlowerO style={{ fontSize: 24, color: '#2d8a4e' }} />
          <span className={s.quickNum}>{plants?.length || 0}</span>
          <span className={s.quickLabel}>植物</span>
        </Card>
        <Card round className={s.quickCard} onClick={() => nav('/care')}>
          <ClockO style={{ fontSize: 24, color: '#f57c00' }} />
          <span className={s.quickNum}>{tTasks.length}</span>
          <span className={s.quickLabel}>今日任务</span>
        </Card>
        <Card round className={s.quickCard} onClick={() => nav('/ai')}>
          <ChatO style={{ fontSize: 24, color: '#1565c0' }} />
          <span className={s.quickNum}>AI</span>
          <span className={s.quickLabel}>助手</span>
        </Card>
        <Card round className={s.quickCard} onClick={() => nav('/care')}>
          <ServiceO style={{ fontSize: 24, color: '#6a1b9a' }} />
          <span className={s.quickNum}>{oTasks.length}</span>
          <span className={s.quickLabel}>逾期</span>
        </Card>
      </div>

      <Card round className={s.actionCard}>
        <Button type="primary" block round size="large" icon={<Plus />} onClick={() => nav('/plants/add')} style={{ marginBottom: 8, height: 48 }}>添加植物</Button>
        <Button block round plain onClick={() => nav('/ai/recognition')} style={{ marginBottom: 8 }}>🔍 拍照识别植物</Button>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button block round plain onClick={() => nav('/encyclopedia')} style={{ fontSize: 13 }}>📚 百科</Button>
          <Button block round plain onClick={() => nav('/stats')} style={{ fontSize: 13 }}>📊 统计</Button>
        </div>
      </Card>

      {plants?.length > 0 && (
        <Card round className={s.recentCard} title="🌿 我的植物">
          {plants.slice(0, 3).map((p: any) => (
            <div key={p.id} className={s.plantItem} onClick={() => nav(`/plants/${p.id}`)}>
              <div className={s.plantIcon}>🪴</div>
              <div className={s.plantInfo}>
                <div className={s.plantName}>{p.name}</div>
                <div className={s.plantMeta}>{p.species} · {p.location}</div>
              </div>
              <Tag size="small" round type={p.status === 'healthy' ? 'success' : 'warning'}>{p.status === 'healthy' ? '健康' : '需养护'}</Tag>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
};

export default Home;
