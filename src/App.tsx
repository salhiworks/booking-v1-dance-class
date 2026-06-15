import { Route, Routes } from 'react-router-dom';
import PublicSite from './pages/PublicSite';
import AdminGate from './admin/AdminGate';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicSite />} />
      <Route path="/admin/*" element={<AdminGate />} />
    </Routes>
  );
}
