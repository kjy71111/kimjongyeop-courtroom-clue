import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// 홈 화면에 추가(PWA) — 인터넷 없이도 열리도록 서비스 워커를 등록한다.
// 안드로이드 앱(Capacitor)은 자산을 앱 안에 품고 있어 등록하지 않는다.
const isNative = Boolean((window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.());

if (import.meta.env.PROD && 'serviceWorker' in navigator && !isNative && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      /* 오프라인 캐시는 없어도 게임은 그대로 동작한다. */
    });
  });
}
