import React from 'react';
import { Loading as VantLoading } from 'react-vant';

const Loading: React.FC = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
    <VantLoading type="spinner" size="48px" color="#4CAF50">加载中...</VantLoading>
  </div>
);
export default Loading;
