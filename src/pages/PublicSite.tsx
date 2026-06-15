import { useEffect, useRef, useState } from 'react';
import Navbar from '../components/public/Navbar';
import Hero from '../components/public/Hero';
import ServicesSection from '../components/public/ServicesSection';
import About from '../components/public/About';
import BookingSection from '../components/public/BookingSection';
import Footer from '../components/public/Footer';
import { supabase } from '../lib/supabase';
import type { Service } from '../lib/types';
import { useStudioSettings } from '../hooks/useStudioSettings';

export default function PublicSite() {
  const [services, setServices] = useState<Service[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const { settings } = useStudioSettings();
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | null>(null);
  const bookingRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('price', { ascending: true });
      if (cancelled) return;
      if (!error && data) setServices(data as Service[]);
      setLoadingServices(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  function scrollTo(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleBook(serviceId?: string) {
    if (serviceId) setPreselectedServiceId(serviceId);
    setTimeout(() => scrollTo('booking'), 50);
  }

  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar settings={settings} onBook={() => handleBook()} onNavigate={scrollTo} />
      <main>
        <Hero settings={settings} onBook={() => handleBook()} />
        <ServicesSection services={services} loading={loadingServices} onBook={(id) => handleBook(id)} />
        <About settings={settings} />
        <div ref={bookingRef}>
          <BookingSection
            services={services}
            settings={settings}
            preselectedServiceId={preselectedServiceId}
            onConsumed={() => setPreselectedServiceId(null)}
          />
        </div>
      </main>
      <Footer settings={settings} />
    </div>
  );
}
