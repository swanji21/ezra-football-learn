import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import TabBar from './components/TabBar';
import Home from './pages/Home';
import Fifa from './pages/Fifa';
import Laws from './pages/Laws';
import Eight from './pages/Eight';
import Me from './pages/Me';
import Login from './pages/Login';

const TITLES: Record<string, string> = {
  '': '에스라 축구 학습',
  fifa: 'FIFA 축구 언어 사전',
  laws: '축구 경기 규칙 2026/27',
  '8v8': '8인제 축구 가이드',
  me: '내 학습 현황',
  login: '로그인',
};

export default function App() {
  const { pathname } = useLocation();
  const section = pathname.split('/')[1] ?? '';

  useEffect(() => {
    const t = TITLES[section];
    document.title = t && section ? `${t} · EZRA 학습` : '에스라 축구 학습';
  }, [section]);

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/fifa" element={<Fifa />} />
        <Route path="/fifa/:itemId" element={<Fifa />} />
        <Route path="/laws" element={<Laws />} />
        <Route path="/laws/:itemId" element={<Laws />} />
        <Route path="/8v8" element={<Eight />} />
        <Route path="/8v8/:itemId" element={<Eight />} />
        <Route path="/me" element={<Me />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <TabBar />
    </>
  );
}
