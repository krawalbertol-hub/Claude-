import { useStore } from '../lib/store';
import { NavHeader, Badge } from '../components/ui';
import { Icon } from '../components/Icon';
import { daysLabel, goalLabel } from '../components/HabitRow';
import { CATEGORY_LABEL } from './Today';
import type { Category } from '../lib/types';

const ORDER: Category[] = ['deporte', 'cuidado', 'mente', 'otro'];

export function Habits({ editHabit, editBlock, openSettings }: { editHabit: (id: string | null) => void; editBlock: (id: string | null) => void; openSettings: () => void }) {
  const habits = useStore((s) => s.habits);
  const blocks = useStore((s) => s.blocks);
  const active = habits.filter((h) => !h.archived);
  const archived = habits.filter((h) => h.archived);
  return (
    <>
      <NavHeader
        title="Hábitos"
        eyebrow={`${active.length} activos`}
        actions={<>
          <button type="button" className="icon-btn" onClick={openSettings} aria-label="Ajustes"><Icon name="gear" size={19} /></button>
          <button type="button" className="icon-btn" onClick={() => editHabit(null)} aria-label="Nuevo hábito"><Icon name="plus" size={20} stroke={2.6} /></button>
        </>}
      />
      <div className="screen">
        <button type="button" className="btn primary" onClick={() => editHabit(null)} style={{ marginTop: 6 }}><Icon name="plus" size={20} stroke={2.6} /> Nuevo hábito</button>

        {ORDER.map((c) => {
          const hs = active.filter((h) => h.category === c);
          if (!hs.length) return null;
          return (
            <section className="section" key={c} aria-label={CATEGORY_LABEL[c]}>
              <div className="section-head"><span className="cap">{CATEGORY_LABEL[c]}</span></div>
              <div className="group">
                {hs.map((h) => (
                  <button type="button" key={h.id} className="row with-icon" onClick={() => editHabit(h.id)}>
                    <Badge icon={h.icon} color={h.color} />
                    <span className="grow">
                      <div className="title">{h.name}</div>
                      <div className="sub">{goalLabel(h)} · {daysLabel(h.days)}{h.start ? ` · ${h.start}${h.end ? `–${h.end}` : ''}` : ''}</div>
                    </span>
                    <Icon name="chevronRight" size={16} stroke={2.4} className="chev" />
                  </button>
                ))}
              </div>
            </section>
          );
        })}

        <section className="section" aria-label="Horario fijo">
          <div className="section-head"><span className="cap">Horario fijo</span><button type="button" onClick={() => editBlock(null)}>Añadir</button></div>
          <div className="group">
            {blocks.map((b) => (
              <button type="button" key={b.id} className="row with-icon" onClick={() => editBlock(b.id)}>
                <Badge icon={b.icon} color={b.color} />
                <span className="grow">
                  <div className="title">{b.name}</div>
                  <div className="sub">{daysLabel(b.days)} · {b.start}–{b.end}</div>
                </span>
                <Icon name="chevronRight" size={16} stroke={2.4} className="chev" />
              </button>
            ))}
            {!blocks.length && <div className="row"><span className="grow sub">Sin bloques fijos.</span></div>}
          </div>
          <p className="footnote">Clases, trabajo o descansos: aparecen en tu horario, pero no se marcan como hábitos.</p>
        </section>

        {archived.length > 0 && (
          <section className="section" aria-label="Archivados">
            <div className="section-head"><span className="cap">Archivados</span></div>
            <div className="group">
              {archived.map((h) => (
                <button type="button" key={h.id} className="row with-icon" onClick={() => editHabit(h.id)} style={{ opacity: 0.6 }}>
                  <Badge icon={h.icon} color={h.color} />
                  <span className="grow"><div className="title">{h.name}</div></span>
                  <Icon name="chevronRight" size={16} stroke={2.4} className="chev" />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
