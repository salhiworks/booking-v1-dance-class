import { useEffect, useMemo, useState } from 'react';
import { Music2, Pencil, Plus, Power, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Service } from '../../lib/types';
import { PageHeader, Card, Empty } from '../ui';
import { Drawer } from './Appointments';
import { formatCurrency, formatDuration } from '../../lib/format';
import { getServiceImage } from '../../lib/imagery';

type Draft = {
  id?: string;
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
  is_active: boolean;
};

const emptyDraft: Draft = {
  name: '',
  description: '',
  duration_minutes: 60,
  price: 35,
  is_active: true,
};

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void refresh();
  }, []);

  async function refresh() {
    setLoading(true);
    const { data } = await supabase
      .from('services')
      .select('*')
      .order('created_at', { ascending: true });
    if (data) setServices(data as Service[]);
    setLoading(false);
  }

  function openCreate() {
    setError(null);
    setDraft({ ...emptyDraft });
  }
  function openEdit(s: Service) {
    setError(null);
    setDraft({
      id: s.id,
      name: s.name,
      description: s.description ?? '',
      duration_minutes: s.duration_minutes,
      price: Number(s.price),
      is_active: s.is_active,
    });
  }

  async function save() {
    if (!draft) return;
    setError(null);
    if (!draft.name.trim()) {
      setError('Please give the class a name.');
      return;
    }
    setSaving(true);
    const payload = {
      name: draft.name.trim(),
      description: draft.description.trim() || null,
      duration_minutes: Math.max(5, Math.floor(draft.duration_minutes || 30)),
      price: Math.max(0, Number(draft.price) || 0),
      is_active: draft.is_active,
    };
    try {
      if (draft.id) {
        const { error } = await supabase
          .from('services')
          .update(payload)
          .eq('id', draft.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('services').insert(payload);
        if (error) throw error;
      }
      await refresh();
      setDraft(null);
    } catch (err: any) {
      setError(err?.message ?? 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(s: Service) {
    const { error } = await supabase
      .from('services')
      .update({ is_active: !s.is_active })
      .eq('id', s.id);
    if (!error) {
      setServices((prev) => prev.map((x) => (x.id === s.id ? { ...x, is_active: !s.is_active } : x)));
    }
  }

  const grouped = useMemo(() => {
    const active = services.filter((s) => s.is_active);
    const inactive = services.filter((s) => !s.is_active);
    return { active, inactive };
  }, [services]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Class catalogue"
        title="Classes & private lessons"
        description="Add new classes, refine descriptions, and decide which sessions are visible to students."
        actions={
          <button onClick={openCreate} className="btn-primary">
            <Plus size={14} /> New class
          </button>
        }
      />

      {loading ? (
        <Card className="p-6">
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-ink-100" />
            ))}
          </div>
        </Card>
      ) : services.length === 0 ? (
        <Empty
          icon={<Music2 size={18} />}
          title="No classes yet"
          description="Create your first class or private lesson — students will see it instantly on the booking page."
          action={
            <button onClick={openCreate} className="btn-primary">
              <Plus size={14} /> Add a class
            </button>
          }
        />
      ) : (
        <>
          <ServiceGroup
            title="Active classes"
            description="Visible on the public booking page right now."
            services={grouped.active}
            onEdit={openEdit}
            onToggle={toggleActive}
          />
          {grouped.inactive.length > 0 && (
            <ServiceGroup
              title="Inactive"
              description="Hidden from the public site. Reactivate at any time."
              services={grouped.inactive}
              onEdit={openEdit}
              onToggle={toggleActive}
            />
          )}
        </>
      )}

      {draft && (
        <Drawer onClose={() => setDraft(null)}>
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">
                  {draft.id ? 'Edit class' : 'New class'}
                </div>
                <h2 className="font-display text-2xl text-ink-900">
                  {draft.id ? draft.name || 'Edit class' : 'Add a class'}
                </h2>
              </div>
              <button
                onClick={() => setDraft(null)}
                aria-label="Close"
                className="rounded-full border border-ink-200 p-2 text-ink-700 hover:bg-ink-50"
              >
                <X size={14} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="label-field" htmlFor="service-name">Class name</label>
                <input
                  id="service-name"
                  className="input-field"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="Contemporary Dance"
                />
              </div>
              <div>
                <label className="label-field" htmlFor="service-description">Description</label>
                <textarea
                  id="service-description"
                  rows={4}
                  className="input-field min-h-[120px] resize-y"
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  placeholder="Lyrical phrasing, floor work, and expressive choreography for intermediate movers."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-field" htmlFor="service-duration">Duration (minutes)</label>
                  <input
                    id="service-duration"
                    type="number"
                    min={5}
                    step={5}
                    className="input-field"
                    value={draft.duration_minutes}
                    onChange={(e) =>
                      setDraft({ ...draft, duration_minutes: Number(e.target.value) || 0 })
                    }
                  />
                </div>
                <div>
                  <label className="label-field" htmlFor="service-price">Price (USD)</label>
                  <input
                    id="service-price"
                    type="number"
                    min={0}
                    step={1}
                    className="input-field"
                    value={draft.price}
                    onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-ink-100 bg-cream-100 p-4">
                <div>
                  <div className="text-sm font-medium text-ink-900">Visible to students</div>
                  <div className="text-xs text-ink-500">
                    Only active classes appear on the public booking page.
                  </div>
                </div>
                <Switch
                  on={draft.is_active}
                  onChange={(on) => setDraft({ ...draft, is_active: on })}
                />
              </label>

              {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button className="btn-ghost" onClick={() => setDraft(null)}>
                  Cancel
                </button>
                <button onClick={save} disabled={saving} className="btn-primary">
                  {saving ? 'Saving…' : 'Save class'}
                </button>
              </div>
            </div>
          </div>
        </Drawer>
      )}
    </div>
  );
}

function ServiceGroup({
  title,
  description,
  services,
  onEdit,
  onToggle,
}: {
  title: string;
  description: string;
  services: Service[];
  onEdit: (s: Service) => void;
  onToggle: (s: Service) => void;
}) {
  if (services.length === 0) return null;
  return (
    <section>
      <div className="mb-3 flex items-end justify-between">
        <div>
          <h2 className="font-display text-2xl text-ink-900">{title}</h2>
          <p className="text-sm text-ink-500">{description}</p>
        </div>
        <div className="text-xs text-ink-500">{services.length}</div>
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {services.map((s) => {
          const visual = getServiceImage(s.name);
          return (
            <Card key={s.id} className="flex items-stretch overflow-hidden p-0">
              <div className="hidden h-auto w-32 flex-shrink-0 overflow-hidden sm:block">
                <img src={visual.image} alt={visual.alt} className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-1 items-start gap-3 p-5">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-xl text-ink-900">{s.name}</h3>
                    {!s.is_active && (
                      <span className="badge bg-ink-100 text-ink-600">Inactive</span>
                    )}
                  </div>
                  <div className="mt-1 text-xs text-ink-500">
                    {formatDuration(s.duration_minutes)} · {formatCurrency(s.price)}
                  </div>
                  {s.description && (
                    <p className="mt-2 line-clamp-3 text-sm text-ink-600">{s.description}</p>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <button
                    onClick={() => onEdit(s)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 hover:border-ink-400"
                  >
                    <Pencil size={12} /> Edit
                  </button>
                  <button
                    onClick={() => onToggle(s)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      s.is_active
                        ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    <Power size={12} />
                    {s.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

function Switch({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 rounded-full transition-colors ${
        on ? 'bg-ink-900' : 'bg-ink-200'
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-cream-50 shadow transition-transform ${
          on ? 'left-5' : 'left-0.5'
        }`}
      />
    </button>
  );
}
