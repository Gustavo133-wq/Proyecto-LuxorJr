// src/components/MovementHistory/MovementHistory.jsx
import { useEffect, useState } from "react";
import { useFirebaseMovements } from "../../hooks/useFirebaseMovements";
import { useNavigate } from "react-router-dom";

const MovementHistory = () => {
  const { getAllMovements } = useFirebaseMovements();
  const [movimientos, setMovimientos] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetch = async () => {
      const data = await getAllMovements();
      setMovimientos(data);
    };
    fetch();
  }, []);

  return (
    <div className="max-w-6xl mx-auto bg-gray-800 p-8 rounded-xl mt-10 shadow-lg text-white">
      <h2 className="text-2xl font-bold mb-6 text-center">
        Historial de Movimientos
      </h2>

      {movimientos.length === 0 ? (
        <p className="text-center text-gray-400">No hay registros aún.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-700 rounded-lg overflow-hidden">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-4 py-2 text-left">Fecha</th>
                <th className="px-4 py-2 text-center">Mano</th>
                <th className="px-4 py-2 text-center">Codo</th>
                <th className="px-4 py-2 text-center">Hombro</th>
                <th className="px-4 py-2 text-center"># Movimientos</th>
                <th className="px-4 py-2 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {movimientos.map((mov) => (
                <tr key={mov.id} className="border-t border-gray-700">
                  <td className="px-4 py-2">
                    {mov.timestamp?.toDate
                      ? mov.timestamp.toDate().toLocaleString()
                      : "Sin fecha"}
                  </td>
                  <td className="px-4 py-2 text-center">{mov.mano ?? 0}°</td>
                  <td className="px-4 py-2 text-center">{mov.codo ?? 0}°</td>
                  <td className="px-4 py-2 text-center">{mov.hombro ?? 0}°</td>
                  <td className="px-4 py-2 text-center">
                    {mov.movimientos?.length ?? 0}
                  </td>
                  <td className="px-4 py-2 text-center">
                    <button
                      onClick={() => navigate(`/visualizar/${mov.id}`)}
                      className="bg-blue-600 hover:bg-blue-700 px-4 py-1 rounded font-semibold"
                    >
                      Visualizar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MovementHistory;
