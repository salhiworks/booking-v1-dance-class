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

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const { data, error } = await supabase
          .from('business_settings')
          .select('*')
          .order('created_at', { ascending: true })
          .limit(1)
          .maybeSingle();
        if (cancelled) return;
        if (!error && data) {
          setSettings({ ...fallback, ...data });
        }
      } catch {
        // keep fallback
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { settings, loading };
}
