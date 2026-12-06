/**
 * HACKATHON DEMO UTILITY BAR (ISOLATED FILE)
 * After your live demo, simply delete this file and remove its import in src/App.jsx
 * to publish the clean production website.
 */
import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw, Server, Sparkles } from 'lucide-react';
import {
  isAppOnline,
  isDemoOfflineEnabled,
  setDemoOfflineEnabled,
  getSyncQueue,
  syncOfflineQueueNow
} from '../data/linkedHealthChain';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:5000';

export default function HackathonDemoBar() {
  const [online, setOnline] = useState(() => isAppOnline());
  const [simOffline, setSimOffline] = useState(() => isDemoOfflineEnabled());
  const [pendingCount, setPendingCount] = useState(() => getSyncQueue().length);
  const [syncMsg, setSyncMsg] = useState('');
  const [backendInfo, setBackendInfo] = useState(null);

  const checkBackend = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/health`);
      if (res.ok) setBackendInfo(await res.json());
    } catch {
      setBackendInfo({ status: 'offline' });
    }
  };

  useEffect(() => {
    checkBackend();
    const handleNet = async () => {
      const nowOnline = isAppOnline();
      setOnline(nowOnline);
      setSimOffline(isDemoOfflineEnabled());
      if (nowOnline && getSyncQueue().length > 0) {
        const res = await syncOfflineQueueNow();
        if (res.synced > 0) {
          setSyncMsg(`Auto-synced ${res.synced} rural record(s) to SQLite!`);
          setTimeout(() => setSyncMsg(''), 4000);
        }
      }
    };
    const handleQueue = () => setPendingCount(getSyncQueue().length);

    window.addEventListener('online', handleNet);
    window.addEventListener('offline', handleNet);
    window.addEventListener('aarogya-network-change', handleNet);
    window.addEventListener('aarogya-sync-change', handleQueue);
    return () => {
      window.removeEventListener('online', handleNet);
      window.removeEventListener('offline', handleNet);
      window.removeEventListener('aarogya-network-change', handleNet);
      window.removeEventListener('aarogya-sync-change', handleQueue);
    };
  }, []);

  const handleToggleOffline = () => {
    setDemoOfflineEnabled(!simOffline);
  };

  const handleManualSync = async () => {
    const res = await syncOfflineQueueNow();
    setPendingCount(res.remaining);
    setSyncMsg(
      res.ok
        ? res.synced > 0
          ? `Synced ${res.synced} record(s) to Flask SQLite!`
          : 'All records already synced.'
        : 'Still offline or Flask backend stopped.'
    );
    setTimeout(() => setSyncMsg(''), 3500);
  };

  return (
    <div style={{ padding: '0 1.25rem', marginTop: '0.6rem' }}>
      <div
        className="aarogya-info-box"
        style={{
          maxWidth: 1240,
          margin: '0 auto',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.6rem',
          padding: '0.55rem 1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap', fontSize: '0.8rem' }}>
          <span
            className="aarogya-pill"
            style={{
              background: online ? '#15803d' : '#d97706',
              color: '#ffffff'
            }}
          >
            {online ? <Wifi size={13} /> : <WifiOff size={13} />}
            {online ? 'Online · Rural Sync Ready' : 'Offline Mode · Local Safe Storage'}
          </span>

          <span>
            Sync Queue: <strong>{pendingCount} pending</strong>
          </span>

          {backendInfo?.status === 'ok' ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#10b981', fontWeight: 700 }}>
              <Sparkles size={13} />
              Gemini Key: {backendInfo.geminiConfigured ? 'Hidden & Active' : 'Add in backend/.env'} ·
              News Key: {backendInfo.newsConfigured ? 'Active' : 'RSS Fallback'}
            </span>
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-muted)' }}>
              <Server size={13} /> Flask Backend Not Running (Offline Engine Active)
            </span>
          )}

          {syncMsg && <strong style={{ color: 'var(--accent)' }}>· {syncMsg}</strong>}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-pill-ghost"
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.76rem' }}
            onClick={handleToggleOffline}
          >
            {simOffline ? 'Restore Online (Demo)' : 'Simulate Offline (Demo)'}
          </button>
          <button
            type="button"
            className="btn-pill-ghost"
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.76rem' }}
            onClick={handleManualSync}
          >
            <RefreshCw size={13} /> Sync Now
          </button>
        </div>
      </div>
    </div>
  );
}