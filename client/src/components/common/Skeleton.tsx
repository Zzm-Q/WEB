import React from 'react';

const pulse = { animation: 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite', borderRadius: 8, background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)', backgroundSize: '200% 100%' };

export const CardSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div style={{ padding: '16px 0' }}>
    {Array(count).fill(0).map((_, i) => (
      <div key={i} style={{ background: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ width: 52, height: 52, ...pulse }} />
          <div style={{ flex: 1 }}>
            <div style={{ height: 16, width: '60%', ...pulse, marginBottom: 8 }} />
            <div style={{ height: 12, width: '40%', ...pulse }} />
          </div>
        </div>
      </div>
    ))}
    <style>{`@keyframes pulse { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }`}</style>
  </div>
);

export const DetailSkeleton: React.FC = () => (
  <div style={{ background: '#f8faf8', minHeight: '100vh' }}>
    <div style={{ height: 240, ...pulse, borderRadius: 0 }} />
    <div style={{ padding: 16 }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: 20, marginBottom: 12 }}>
        <div style={{ height: 18, width: '50%', ...pulse, marginBottom: 12 }} />
        <div style={{ height: 14, width: '80%', ...pulse, marginBottom: 8 }} />
        <div style={{ height: 14, width: '70%', ...pulse }} />
      </div>
    </div>
    <style>{`@keyframes pulse { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }`}</style>
  </div>
);
