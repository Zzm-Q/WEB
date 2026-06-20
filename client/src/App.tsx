import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'react-vant';
import { Layout, BlankLayout } from './components/layout';
import Loading from './components/common/Loading';
import { useStore } from './store';

const Home = React.lazy(() => import('./pages/home'));
const PlantList = React.lazy(() => import('./pages/plant/list'));
const PlantDetail = React.lazy(() => import('./pages/plant/detail'));
const PlantAdd = React.lazy(() => import('./pages/plant/add'));
const PlantEdit = React.lazy(() => import('./pages/plant/edit'));
const PlantGrowth = React.lazy(() => import('./pages/plant/growth'));
const Care = React.lazy(() => import('./pages/care'));
const CareAdd = React.lazy(() => import('./pages/care/add'));
const AIPage = React.lazy(() => import('./pages/ai'));
const AIRecognition = React.lazy(() => import('./pages/ai/recognition'));
const AISettings = React.lazy(() => import('./pages/ai/settings'));
const Encyclopedia = React.lazy(() => import('./pages/encyclopedia'));
const Stats = React.lazy(() => import('./pages/stats'));
const ForumList = React.lazy(() => import('./pages/forum'));
const ForumDetail = React.lazy(() => import('./pages/forum/detail'));
const ForumNew = React.lazy(() => import('./pages/forum/new'));
const UserProfile = React.lazy(() => import('./pages/user/profile'));
const Devices = React.lazy(() => import('./pages/devices'));
const DeviceAdd = React.lazy(() => import('./pages/devices/add'));
const Membership = React.lazy(() => import('./pages/membership'));
const Error404 = React.lazy(() => import('./pages/error/404'));

const theme = {
  '--rv-primary-color': '#2d8a4e',
  '--rv-success-color': '#43a047',
  '--rv-warning-color': '#f57c00',
  '--rv-danger-color': '#e53935',
  '--rv-info-color': '#1565c0',
  '--rv-background-color': '#f5f6f7',
  '--rv-text-color': '#1a1a2e',
  '--rv-text-color-2': '#5a6b5e',
  '--rv-button-primary-background-color': '#2d8a4e',
  '--rv-button-primary-border-color': '#2d8a4e',
  '--rv-button-default-height': '40px',
  '--rv-button-border-radius': '10px',
  '--rv-cell-font-size': '15px',
  '--rv-cell-background-color': '#fff',
  '--rv-card-border-radius': '14px',
  '--rv-tabbar-height': '0px',
};

export default function App() {
  const { checkAuth, fetchPlants, fetchAll, init } = useStore() as any;

  useEffect(() => {
    init?.();
    checkAuth().then(() => {
      const state = useStore.getState();
      if (state.isAuth) {
        fetchPlants();
        fetchAll?.();
      }
    });
  }, []);

  return (
    <ConfigProvider themeVars={theme}>
      <BrowserRouter>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="plants" element={<PlantList />} />
              <Route path="plants/:id" element={<PlantDetail />} />
              <Route path="plants/add" element={<PlantAdd />} />
              <Route path="plants/edit/:id" element={<PlantEdit />} />
              <Route path="plants/:id/growth" element={<PlantGrowth />} />
              <Route path="encyclopedia" element={<Encyclopedia />} />
              <Route path="stats" element={<Stats />} />
              <Route path="forum" element={<ForumList />} />
              <Route path="forum/:id" element={<ForumDetail />} />
              <Route path="forum/new" element={<ForumNew />} />
              <Route path="devices" element={<Devices />} />
              <Route path="devices/add" element={<DeviceAdd />} />
              <Route path="membership" element={<Membership />} />
              <Route path="care" element={<Care />} />
              <Route path="care/add" element={<CareAdd />} />
              <Route path="ai" element={<AIPage />} />
              <Route path="ai/recognition" element={<AIRecognition />} />
              <Route path="ai/settings" element={<AISettings />} />
              <Route path="user" element={<UserProfile />} />
            </Route>
            <Route path="/error" element={<BlankLayout><Error404 /></BlankLayout>} />
            <Route path="*" element={<Navigate to="/error" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ConfigProvider>
  );
}
