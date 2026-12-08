import { useEffect, useState } from 'react';
import { useStore } from './lib/store';
import { today } from './lib/date';
import { Icon } from './components/Icon';
import { useNow } from './components/ui';
import { LogoMark } from './components/Logo';
import { Today } from './views/Today';
import { Week } from './views/Week';
import { Progress } from './views/Progress';
import { Habits } from './views/Habits';
import { HabitDetail } from './views/HabitDetail';
import { BlockEditor, HabitEditor, SettingsSheet } from './views/Editors';

type Tab = 'today' | 'week' | 'progress' | 'habits';
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'today', label: 'Hoy', icon: 'todayRing' },
  { id: 'week', label: 'Semana', icon: 'calendar' },
  { id: 'progress', label: 'Progreso', icon: 'chart' },
  { id: 'habits', label: 'Hábitos', icon: 'list' },
];

type Modal = { kind: 'detail'; id: string } | { kind: 'edit'; id: string | null } | { kind: 'block'; id: string | null } | { kind: 'settings' } | null;

export function App() {
  const theme = useStore((s) => s.settings.theme);
  const timer = useStore((s) => s.timer);
  const [tab, setTab] = useState<Tab>(() => (sessionStorage.getItem('tab') as Tab) || 'today');
  const [date, setDate] = useState(today);
  const [modal, setModal] = useState<Modal>(null);
  const [toastMsg, setToast] = useState<string | null>(null);
  const now = useNow(timer ? 1000 : 30000);

  // Tema: automático según el sistema, o fijo
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'auto' && mq.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#000000' : '#F2F2F7'));
    };
    apply(); mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  useEffect(() => { sessionStorage.setItem('tab', tab); window.scrollTo(0, 0); }, [tab]);
  // Si se vuelve a abrir la app otro día, saltar al día de hoy
  useEffect(() => {
    let last = new Date().toDateString();
    const on = () => {
      if (document.visibilityState !== 'visible') return;
      const nowDay = new Date().toDateString();
      if (nowDay !== last) { last = nowDay; setDate(today()); }
    };
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);

  const toast = (t: string) => { setToast(t); setTimeout(() => setToast(null), 2600); };
  const openHabit = (id: string) => setModal({ kind: 'detail', id });
  const goToDay = (d: Date) => { setDate(d); setTab('today'); };

  return (
    <div className="app">
      <Splash />
      <main>
        {tab === 'today' && <Today date={date} setDate={setDate} now={now} openHabit={openHabit} openSettings={() => setModal({ kind: 'settings' })} />}
        {tab === 'week' && <Week goToDay={goToDay} openHabit={openHabit} now={now} />}
        {tab === 'progress' && <Progress openHabit={openHabit} goToDay={goToDay} />}
        {tab === 'habits' && <Habits editHabit={(id) => setModal({ kind: 'edit', id })} editBlock={(id) => setModal({ kind: 'block', id })} openSettings={() => setModal({ kind: 'settings' })} />}
      </main>

      <nav className="tabbar" aria-label="Secciones">
        <div className="tabbar-inner" role="tablist">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" className="tab" aria-selected={tab === t.id} onClick={() => (tab === t.id ? window.scrollTo({ top: 0, behavior: 'smooth' }) : setTab(t.id))}>
              <Icon name={t.icon} size={25} stroke={tab === t.id ? 2.3 : 1.9} />
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      {modal?.kind === 'detail' && <HabitDetail id={modal.id} date={date} now={now} onClose={() => setModal(null)} onEdit={() => setModal({ kind: 'edit', id: modal.id })} />}
      {modal?.kind === 'edit' && <HabitEditor id={modal.id} onClose={() => setModal(null)} />}
      {modal?.kind === 'block' && <BlockEditor id={modal.id} onClose={() => setModal(null)} />}
      {modal?.kind === 'settings' && <SettingsSheet onClose={() => setModal(null)} toast={toast} />}
      {toastMsg && <div className="toast" role="status"><Icon name="check" size={18} stroke={2.6} />{toastMsg}</div>}
    </div>
  );
}

/** Pantalla de bienvenida con el logo (una vez por sesión) */
function Splash() {
  const [phase, setPhase] = useState<'show' | 'hide' | 'gone'>(() => {
    try { return sessionStorage.getItem('splash') ? 'gone' : 'show'; } catch { return 'gone'; }
  });
  useEffect(() => {
    if (phase !== 'show') return;
    try { sessionStorage.setItem('splash', '1'); } catch { /* sin almacenamiento */ }
    const a = setTimeout(() => setPhase('hide'), 900);
    const b = setTimeout(() => setPhase('gone'), 1300);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [phase]);
  if (phase === 'gone') return null;
  return (
    <div className={`splash ${phase === 'hide' ? 'out' : ''}`} aria-hidden="true">
      <div className="splash-mark"><LogoMark size={96} /></div>
      <div className="splash-name">Ritmo</div>
    </div>
  );
}
