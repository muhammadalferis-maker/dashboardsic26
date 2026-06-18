import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import Beranda from './components/tabs/Beranda';
import PetaZonasi from './components/tabs/PetaZonasi';
import AnalisisRegresi from './components/tabs/AnalisisRegresi';
import ProyeksiForecast from './components/tabs/ProyeksiForecast';
import AnalisisJalur from './components/tabs/AnalisisJalur';
import ProfilIndustri from './components/tabs/ProfilIndustri';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Beranda />} />
            <Route path="peta" element={<PetaZonasi />} />
            <Route path="regresi" element={<AnalisisRegresi />} />
            <Route path="proyeksi" element={<ProyeksiForecast />} />
            <Route path="jalur" element={<AnalisisJalur />} />
            <Route path="profil" element={<ProfilIndustri />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
