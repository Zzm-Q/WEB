import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Empty } from 'react-vant';

const Error404: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div style={{ padding: 60, textAlign: 'center' }}>
      <Empty description="页面不存在" />
      <Button type="primary" style={{ marginTop: 16 }} onClick={() => navigate('/')}>返回首页</Button>
    </div>
  );
};

export default Error404;
