// src/components/ControlPanel/ControlPanel.jsx
import { useState } from "react";
import { useFirebaseMovements } from "../../hooks/useFirebaseMovements";
import {
  PlayIcon,
  TrashIcon,
  AdjustmentsHorizontalIcon,
} from "@heroicons/react/24/solid";

const ControlPanel = () => {
  const [mano, setMano] = useState(0);
  const [codo, setCodo] = useState(0);
  const [hombro, setHombro] = useState(0);
  const [movimientos, setMovimientos] = useState([]);
  const [grabando, setGrabando] = useState(false);
  const { saveMovement } = useFirebaseMovements();
  const [contador, setContador] = useState(0);

  const handleSliderChange = (parte, valor) => {
    if (grabando) {
      const movimiento = {
        parte,
        valor,
        timestamp: new Date().toISOString(),
      };
      setMovimientos((prev) => [...prev, movimiento]);
      setContador((prev) => prev + 1);
    }

    // actualizar los valores
    if (parte === "Mano") setMano(valor);
    if (parte === "Codo") setCodo(valor);
    if (parte === "Hombro") setHombro(valor);
  };

  const handleStartRecording = async () => {
    if (!grabando) return;

    const data = {
      mano,
      codo,
      hombro,
      movimientos,
    };

    await saveMovement(data);
    setContador(0);
    setMovimientos([]);
    setGrabando(false);
  };

  const resetSliders = () => {
    setContador(0);
    setMano(0);
    setCodo(0);
    setHombro(0);
    setMovimientos([]);
    setGrabando(false);
  };

  return (
    <div className="max-w-3xl mx-auto bg-gray-800 p-8 rounded-xl shadow-lg mt-8 text-white">
      <h2 className="text-2xl font-bold mb-6 text-center flex items-center justify-center gap-2">
        <AdjustmentsHorizontalIcon className="h-6 w-6 text-blue-400" />
        Control del Brazo Robótico
      </h2>
      <p className="text-center text-sm text-gray-400 mb-6">
        {grabando
          ? `Movimientos registrados: ${contador}`
          : "Presiona 'Iniciar Grabación' para comenzar"}
      </p>

      <div className="space-y-6">
        {/* MANO */}
        <div>
          <label className="block text-lg font-semibold mb-1">
            Mano: <span className="text-blue-400">{mano}°</span>
          </label>
          <input
            type="range"
            min="0"
            max="180"
            value={mano}
            onChange={(e) =>
              handleSliderChange("Mano", parseInt(e.target.value))
            }
            className="w-full accent-blue-500"
          />
        </div>

        {/* CODO */}
        <div>
          <label className="block text-lg font-semibold mb-1">
            Codo: <span className="text-blue-400">{codo}°</span>
          </label>
          <input
            type="range"
            min="0"
            max="180"
            value={codo}
            onChange={(e) =>
              handleSliderChange("Codo", parseInt(e.target.value))
            }
            className="w-full accent-blue-500"
          />
        </div>

        {/* HOMBRO */}
        <div>
          <label className="block text-lg font-semibold mb-1">
            Hombro: <span className="text-blue-400">{hombro}°</span>
          </label>
          <input
            type="range"
            min="0"
            max="180"
            value={hombro}
            onChange={(e) =>
              handleSliderChange("Hombro", parseInt(e.target.value))
            }
            className="w-full accent-blue-500"
          />
        </div>
      </div>

      <div className="mt-8 flex justify-center gap-6">
        <button
          onClick={() => setGrabando(true)}
          disabled={grabando}
          className={`flex items-center gap-2 px-6 py-2 rounded-lg font-semibold transition-colors ${
            grabando
              ? "bg-gray-600 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          <PlayIcon className="h-5 w-5" />
          {grabando ? "Grabando..." : "Iniciar Grabación"}
        </button>

        <button
          onClick={handleStartRecording}
          disabled={!grabando || movimientos.length === 0}
          className={`flex items-center gap-2 px-6 py-2 rounded-lg font-semibold transition-colors ${
            !grabando || movimientos.length === 0
              ? "bg-gray-600 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          💾 Guardar
        </button>

        <button
          onClick={resetSliders}
          className="flex items-center gap-2 px-6 py-2 rounded-lg font-semibold bg-red-600 hover:bg-red-700 transition-colors"
        >
          <TrashIcon className="h-5 w-5" />
          Limpiar
        </button>
      </div>

      <p className="text-center text-gray-400 text-sm mt-6">
        * Mueve los sliders y presiona “Guardar” para registrar los datos en
        Firestore.
      </p>
    </div>
  );
};

export default ControlPanel;
