import React from 'react'
import ReactDOM from 'react-dom/client'
import WeaponMain from './weapon/weapon.jsx'
import FrontHeader from './shared/front.jsx'
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import WeaponsDataShow from './datashow/showmain.jsx'
import IntelligentQuery from './intelligent/IntelligentQuery.jsx'
import './weapon/weapon.css'


ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>

    <div className="min-h-screen bg-gray-50">
      <BrowserRouter>
        <Routes>
          {/* 注意路径和你 FrontHeader 里保持一致 */}
          <Route path="/weapon" element={<WeaponMain />} />
          <Route path="/data" element={<WeaponsDataShow />} />
          <Route path="/ai" element={<IntelligentQuery />} />
          <Route path="/history" element={<div>历史记录页（先占坑）</div>} />
        </Routes>
        {/* <FrontHeader base="/weapon" /> */}
      </BrowserRouter >
      {/* <WeaponMain /> */}
    </div>
  </React.StrictMode>
)