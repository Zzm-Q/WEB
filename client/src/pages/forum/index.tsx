import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Tag, Empty } from 'react-vant';
import { Plus, FireO, ClockO } from '@react-vant/icons';
import { getImageUrl } from '../../utils/image';
import s from './forum.module.css';

const ForumList: React.FC = () => {
  const nav = useNavigate();
  const [posts, setPosts] = useState<any[]>([]);
  const [tag, setTag] = useState('all');
  const [sort, setSort] = useState('latest');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const api = (url: string) => fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}${url}`).then(r => r.json());

  useEffect(() => { load(1, true); }, [tag, sort]);

  const load = async (p: number, reset = false) => {
    const d = await api(`/forum/posts?page=${p}&pageSize=20&tag=${tag}&sort=${sort}`);
    if (d.success) {
      setPosts(prev => reset ? d.data.data : [...prev, ...d.data.data]);
      setHasMore(p < d.data.totalPages);
      setPage(p);
    }
  };

  const tags = [
    { v: 'all', l: '全部', icon: '📋' },
    { v: 'share', l: '经验分享', icon: '💡' },
    { v: 'question', l: '养护求助', icon: '❓' },
    { v: 'care', l: '植物晒图', icon: '📸' },
  ];

  return (
    <div className={s.page}>
      <div className={s.header}>
        <h2>🌐 植物社区</h2>
        <Button type="primary" size="small" icon={<Plus />} round onClick={() => nav('/forum/new')}>发帖</Button>
      </div>

      <div className={s.tabs}>
        {tags.map(t => (
          <span key={t.v} className={`${s.tag} ${tag === t.v ? s.tagActive : ''}`} onClick={() => setTag(t.v)}>{t.icon} {t.l}</span>
        ))}
      </div>

      <div className={s.sortBar}>
        <span className={sort === 'latest' ? s.active : ''} onClick={() => setSort('latest')}><ClockO /> 最新</span>
        <span className={sort === 'hot' ? s.active : ''} onClick={() => setSort('hot')}><FireO /> 最热</span>
      </div>

      {posts.length === 0 ? <Empty description="还没有帖子，快来发第一个吧" /> : (
        posts.map(p => (
          <Card key={p.id} round className={s.card} onClick={() => nav(`/forum/${p.id}`)}>
            <div className={s.postHeader}>
              <div className={s.avatar}>{p.author?.avatar ? <img src={getImageUrl(p.author.avatar)} alt="" /> : '👤'}</div>
              <div className={s.authorInfo}>
                <span className={s.authorName}>{p.author?.name}</span>
                <span className={s.time}>{new Date(p.createdAt).toLocaleDateString()}</span>
              </div>
              <Tag color={p.tag === 'question' ? '#F44336' : p.tag === 'share' ? '#2196F3' : p.tag === 'care' ? '#4CAF50' : '#9E9E9E'} textColor="#fff" size="small" round>
                {p.tag === 'share' ? '分享' : p.tag === 'question' ? '求助' : p.tag === 'care' ? '晒图' : '其他'}
              </Tag>
            </div>
            <h3 className={s.postTitle}>{p.title}</h3>
            <p className={s.postContent}>{p.content.length > 120 ? p.content.slice(0, 120) + '...' : p.content}</p>
            {p.images?.length > 0 && (
              <div className={s.images}>
                {p.images.slice(0, 3).map((img: string, i: number) => (
                  <img key={i} src={getImageUrl(img)} alt="" className={s.thumb} />
                ))}
              </div>
            )}
            <div className={s.postMeta}>
              <span>❤️ {p.likeCount}</span>
              <span>💬 {p.commentCount}</span>
            </div>
          </Card>
        ))
      )}
      {hasMore && posts.length > 0 && (
        <Button block plain round onClick={() => load(page + 1)} style={{ marginTop: 12 }}>加载更多</Button>
      )}
    </div>
  );
};

export default ForumList;
