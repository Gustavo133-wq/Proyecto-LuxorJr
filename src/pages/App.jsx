// src/App.jsx
import Header from "../components/Common/Header";
import ControlPanel from "../components/ControlPanel/ControlPanel";
import PlaybackPanel from "../components/PlaybackPanel/PlaybackPanel";
import MovementHistory from "../components/MovementHistory/MovementHistory";

import { Routes, Route, Navigate } from "react-router-dom";

function App() {
  return (
    <>
      <Header />
      <div className="pt-24 px-6 min-h-screen bg-gray-900">
        <Routes>
          <Route path="/registrar" element={<ControlPanel />} />
          <Route path="/visualizar" element={<PlaybackPanel />} />
          <Route path="/visualizar/:id" element={<PlaybackPanel />} />
          <Route path="/historial" element={<MovementHistory />} />
          <Route path="*" element={<Navigate to="/registrar" replace />} />
        </Routes>
      </div>
    </>
  );
}

export default App;
