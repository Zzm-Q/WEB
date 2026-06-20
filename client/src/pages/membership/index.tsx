import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Toast } from 'react-vant';
import { useAuth } from '../../hooks';
import s from './membership.module.css';

const tiers = [
  {
    name: '免费版',
    price: '0',
    period: '永久',
    color: '#6b7280',
    bg: '#f9fafb',
    features: ['最多5株植物', '基础养护提醒', '植物百科浏览', '社区浏览', '设备管理（1台）'],
    disabled: ['AI 聊天助手', 'AI 植物识别', '高级数据统计', '生长记录时间线', '设备管理（无限）', '优先客服支持'],
  },
  {
    name: '专业版',
    price: '29.9',
    period: '月',
    color: '#4ade80',
    bg: '#f0fdf4',
    tag: '推荐',
    features: ['无限植物管理', 'AI 聊天助手（DeepSeek/Kimi）', 'AI 植物识别', '高级数据统计', '生长记录时间线', '设备管理（无限）', '养护报告导出', '社区发帖特权'],
    disabled: ['优先客服支持', '专属顾问', 'API 接口开放'],
  },
  {
    name: '企业版',
    price: '99.9',
    period: '月',
    color: '#111827',
    bg: '#f3f4f6',
    features: ['专业版全部功能', '多用户管理', '团队协作', '设备群控', '优先客服支持', '专属技术顾问', 'API 接口开放', '私有化部署支持', '定制开发服务'],
    disabled: [],
  },
];

const Membership: React.FC = () => {
  const nav = useNavigate();
  const { isAuth } = useAuth() as any;
  const [selected, setSelected] = useState<number | null>(null);

  const handleUpgrade = (tier: string) => {
    if (!isAuth) { Toast.fail('请先登录'); return; }
    Toast.success(`已提交${tier}开通申请，客服将尽快联系您`);
  };

  return (
    <div className={s.page}>
      <div className={s.hero}>
        <h1>升级会员，解锁全部功能</h1>
        <p>选择适合你的方案，开启专业植物养护体验</p>
      </div>

      <div className={s.grid}>
        {tiers.map((tier, i) => (
          <Card key={i} round className={`${s.card} ${i === 1 ? s.cardFeatured : ''}`} style={{ borderColor: i === 1 ? tier.color : '#e5e7eb' }}>
            {tier.tag && <span className={s.tag} style={{ background: tier.color }}>{tier.tag}</span>}
            <div className={s.cardHead} style={{ background: tier.bg }}>
              <h3 style={{ color: tier.color }}>{tier.name}</h3>
              <div className={s.price}>
                <span className={s.currency}>¥</span>
                <span className={s.amount}>{tier.price}</span>
                <span className={s.period}>/{tier.period}</span>
              </div>
            </div>
            <div className={s.features}>
              {tier.features.map((f, j) => (
                <div key={j} className={s.feature}>
                  <span className={s.check}>✓</span>
                  <span>{f}</span>
                </div>
              ))}
              {tier.disabled.map((f, j) => (
                <div key={`d${j}`} className={s.featureDisabled}>
                  <span className={s.cross}>✕</span>
                  <span>{f}</span>
                </div>
              ))}
            </div>
            <div className={s.cardFooter}>
              <Button
                type={i === 1 ? 'primary' : i === 2 ? 'default' : 'default'}
                block
                round
                size="large"
                onClick={() => handleUpgrade(tier.name)}
                style={i === 2 ? { background: '#111827', color: '#fff', borderColor: '#111827' } : {}}
              >
                {i === 0 ? '当前方案' : `开通${tier.name}`}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <div className={s.faq}>
        <h3>常见问题</h3>
        <div className={s.faqItem}>
          <h4>如何开通会员？</h4>
          <p>点击对应方案的「开通」按钮，提交申请后客服将在24小时内联系您完成开通。</p>
        </div>
        <div className={s.faqItem}>
          <h4>可以随时取消吗？</h4>
          <p>专业版和企业版均支持随时取消，未使用的时长可申请退款。</p>
        </div>
        <div className={s.faqItem}>
          <h4>企业版有什么特别之处？</h4>
          <p>企业版支持多用户协作、批量设备管理、API 接口对接，适合农业企业和研究机构使用。</p>
        </div>
      </div>
    </div>
  );
};

export default Membership;
