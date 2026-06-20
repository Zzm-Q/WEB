import React from 'react';
import { Button } from 'react-vant';

interface Props {
  image?: string;
  emoji?: string;
  title: string;
  desc?: string;
  actionText?: string;
  onAction?: () => void;
}

const EmptyState: React.FC<Props> = ({ image, emoji, title, desc, actionText, onAction }) => (
  <div style={{
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    padding: '60px 32px', textAlign: 'center',
  }}>
    {image ? (
      <img src={image} alt="" style={{ width: 160, height: 160, marginBottom: 20, opacity: 0.85 }} />
    ) : (
      <span style={{ fontSize: 72, marginBottom: 16 }}>{emoji || '📭'}</span>
    )}
    <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1a1a2e', marginBottom: 8 }}>{title}</h3>
    {desc && <p style={{ fontSize: 14, color: '#8a9b8e', marginBottom: 20, lineHeight: 1.6 }}>{desc}</p>}
    {actionText && onAction && (
      <Button type="primary" round onClick={onAction} style={{ minWidth: 140 }}>{actionText}</Button>
    )}
  </div>
);

export default EmptyState;
