import React from 'react'
import ReactDOM from 'react-dom/client'
import WeaponMain from './weapon/weapon.jsx'
import FrontHeader from './shared/front.jsx'
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import WeaponsDataShow from './datashow/showmain.jsx'
import IntelligentQuery from './intelligent/IntelligentQuery.jsx'
import HistoryPage from './history/records.jsx';
import './weapon/weapon.css'
import { UserProvider } from './contexts/UserContext.jsx';
import UserHomePage from './userpages/UserHomePage.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>

    <UserProvider>
      <div className="min-h-screen bg-gray-50">
        <BrowserRouter>
          <Routes>

            <Route path="" element={<WeaponMain />} />
            <Route path="/data" element={<WeaponsDataShow />} />
            <Route path="/ai" element={<IntelligentQuery />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/user" element={<UserHomePage />} />

          </Routes>

        </BrowserRouter >

      </div>
    </UserProvider>

  </React.StrictMode>
)