import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Tag, Toast } from 'react-vant';
import { getImageUrl } from '../../../utils/image';
import s from './detail.module.css';

const ForumDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const [post, setPost] = useState<any>(null);
  const [comment, setComment] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [liked, setLiked] = useState(false);

  const token = localStorage.getItem('token');
  const auth = (h: any = {}) => ({ ...h, Authorization: `Bearer ${token}` });
  const api = (url: string, opts?: any) => fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}${url}`, { headers: { 'Content-Type': 'application/json', ...auth() }, ...opts }).then(r => r.json());

  useEffect(() => { if (id) api(`/forum/posts/${id}`).then(d => { if (d.success) setPost(d.data); }); }, [id]);

  const toggleLike = async () => {
    if (!token) { Toast.fail('请先登录'); return; }
    const d = await api(`/forum/posts/${id}/like`, { method: 'POST' });
    if (d.success) { setLiked(d.data.liked); setPost((p: any) => ({ ...p, likeCount: p.likeCount + (d.data.liked ? 1 : -1) })); }
  };

  const submitComment = async () => {
    if (!token) { Toast.fail('请先登录'); return; }
    if (!comment.trim()) return;
    const body: any = { content: comment };
    if (replyTo) body.parentId = replyTo;
    const d = await api(`/forum/posts/${id}/comments`, { method: 'POST', body: JSON.stringify(body) });
    if (d.success) { setPost((p: any) => ({ ...p, comments: replyTo ? p.comments.map((c: any) => c.id === replyTo ? { ...c, replies: [...c.replies, d.data] } : c) : [...p.comments, d.data], commentCount: p.commentCount + 1 })); }
    setComment(''); setReplyTo(null);
  };

  if (!post) return <div style={{ padding: 60, textAlign: 'center', color: '#999' }}>加载中...</div>;

  return (
    <div className={s.page}>
      <span className={s.back} onClick={() => nav('/forum')}>← 返回社区</span>

      <Card round className={s.main}>
        <div className={s.postHead}>
          <div className={s.avatar}>{post.author?.avatar ? <img src={getImageUrl(post.author.avatar)} alt="" /> : '👤'}</div>
          <div>
            <div className={s.authorName}>{post.author?.name}</div>
            <div className={s.time}>{new Date(post.createdAt).toLocaleString()}</div>
          </div>
          <Tag color={post.tag === 'question' ? '#F44336' : post.tag === 'share' ? '#2196F3' : post.tag === 'care' ? '#4CAF50' : '#9E9E9E'} textColor="#fff" size="small" round>
            {post.tag === 'share' ? '分享' : post.tag === 'question' ? '求助' : post.tag === 'care' ? '晒图' : '其他'}
          </Tag>
        </div>
        <h2 className={s.title}>{post.title}</h2>
        <p className={s.content}>{post.content}</p>
        {post.images?.length > 0 && <div className={s.images}>{post.images.map((img: string, i: number) => <img key={i} src={getImageUrl(img)} alt="" className={s.fullImg} />)}</div>}
        <div className={s.actions}>
          <span onClick={toggleLike} className={liked ? s.liked : ''}>{liked ? '❤️' : '🤍'} {post.likeCount}</span>
          <span>💬 {post.commentCount}</span>
        </div>
      </Card>

      <Card round className={s.commentSection} title={`评论 (${post.comments?.length || 0})`}>
        {post.comments?.map((c: any) => (
          <div key={c.id} className={s.comment}>
            <div className={s.commentHead}>
              <strong className={s.commentAuthor}>{c.author?.name}</strong>
              <span className={s.commentTime}>{new Date(c.createdAt).toLocaleDateString()}</span>
            </div>
            <p className={s.commentContent}>{c.content}</p>
            <div className={s.commentActions}>
              <span onClick={() => api(`/forum/comments/${c.id}/like`, { method: 'POST' }).then(() => { setPost((p: any) => ({ ...p, comments: p.comments.map((x: any) => x.id === c.id ? { ...x, likeCount: x.likeCount + 1 } : x) })); })}>❤️ {c.likeCount}</span>
              <span onClick={() => setReplyTo(c.id)}>💬 回复</span>
            </div>
            {c.replies?.map((r: any) => (
              <div key={r.id} className={s.reply}>
                <strong>{r.author?.name}</strong>：{r.content}
              </div>
            ))}
          </div>
        ))}
        <div className={s.inputRow}>
          {replyTo && <span className={s.replyHint}>回复中... <span onClick={() => setReplyTo(null)} style={{ cursor: 'pointer' }}>✕</span></span>}
          <input placeholder="写评论..." value={comment} onChange={e => setComment(e.target.value)} onKeyDown={e => e.key === 'Enter' && submitComment()} className={s.input} />
          <Button size="small" type="primary" round onClick={submitComment}>发送</Button>
        </div>
      </Card>
    </div>
  );
};

export default ForumDetail;
