import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { BusinessSettings } from '../lib/types';

const fallback: BusinessSettings = {
  id: 'fallback',
  business_name: 'Lumière Dance Studio',
  business_email: 'hello@lumiere-dance.com',
  business_phone: '(415) 555-0124',
  business_address: '210 Linden Street, Studio 4, San Francisco',
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  created_at: new Date().toISOString(),
};

export function useStudioSettings() {
  const [settings, setSettings] = useState<BusinessSettings>(fallback);
  const [loading, setLoading] = useState(true);
  // The real settings row (null = none) and whether loading it failed.
  const [row, setRow] = useState<BusinessSettings | null>(null);
  const [failed, setFailed] = useState<false | 'missing' | 'error'>(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setFailed(false);
      try {
        const { data, error } = await supabase
          .from('business_settings')
          .select('*')
          .order('created_at', { ascending: true })
          .limit(1)
          .maybeSingle();
        if (cancelled) return;
        if (error) setFailed(error.code === 'PGRST205' || error.code === '42P01' ? 'missing' : 'error');
        else setRow((data as BusinessSettings | null) ?? null);
        if (!error && data) {
          setSettings({ ...fallback, ...data });
        }
      } catch {
        // keep fallback
        if (!cancelled) setFailed('error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return { settings, loading, row, failed, reload: () => setReloadKey((k) => k + 1) };
}
