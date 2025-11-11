import { useState, useEffect, useRef } from "react";
import { useFirebaseMovements } from "../../hooks/useFirebaseMovements";
import Gauge from "./GaugeChart";
import RobotArm from "../RobotArm/RobotArm";
import RobotArm3D from "../RobotArm/RobotArm3D";
import { useParams } from "react-router-dom";

const PlaybackPanel = () => {
  const [modo, setModo] = useState("paralelo");
  const [velocidad, setVelocidad] = useState(1);
  const [mano, setMano] = useState(0);
  const [codo, setCodo] = useState(0);
  const [hombro, setHombro] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [vista3D, setVista3D] = useState(false);

  const { getLastMovement, getMovementById } = useFirebaseMovements();
  const { id } = useParams();
  const [movimientos, setMovimientos] = useState([]);

  // Referencias para animación fluida
  const animationRef = useRef(null);
  const startTimeRef = useRef(null);
  const currentStepRef = useRef(0);
  const targetValuesRef = useRef({ mano: 0, codo: 0, hombro: 0 });
  const startValuesRef = useRef({ mano: 0, codo: 0, hombro: 0 });

  useEffect(() => {
    const fetch = async () => {
      let data;
      if (id) {
        data = await getMovementById(id);
      } else {
        data = await getLastMovement();
      }
      if (data) {
        setMovimientos(data.movimientos || []);
      }
    };
    fetch();
  }, [id]);

  // Función de interpolación suave (easing)
  const easeInOutCubic = (t) => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };

  // Función de interpolación lineal
  const lerp = (start, end, t) => {
    return start + (end - start) * t;
  };

  // Animación fluida para 3D
  const animateSmooth3D = (movimientosData) => {
    const manoMovs = movimientosData.filter((m) => m.parte === "Mano");
    const codoMovs = movimientosData.filter((m) => m.parte === "Codo");
    const hombroMovs = movimientosData.filter((m) => m.parte === "Hombro");

    const maxLength = Math.max(
      manoMovs.length,
      codoMovs.length,
      hombroMovs.length
    );
    let currentStep = 0;

    // Valores iniciales
    startValuesRef.current = { mano: mano, codo: codo, hombro: hombro };

    const animateStep = () => {
      if (currentStep >= maxLength) {
        setReproduciendo(false);
        return;
      }

      // Obtener valores objetivo para este paso
      const targetMano = manoMovs[currentStep]?.valor ?? mano;
      const targetCodo = codoMovs[currentStep]?.valor ?? codo;
      const targetHombro = hombroMovs[currentStep]?.valor ?? hombro;

      targetValuesRef.current = {
        mano: targetMano,
        codo: targetCodo,
        hombro: targetHombro,
      };

      // Duración de la transición basada en velocidad
      const duration = 1200 * velocidad; // ms
      const startTime = performance.now();

      const animateTransition = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Aplicar easing para movimiento más natural
        const easedProgress = easeInOutCubic(progress);

        // Interpolar valores
        const newMano = lerp(
          startValuesRef.current.mano,
          targetValuesRef.current.mano,
          easedProgress
        );
        const newCodo = lerp(
          startValuesRef.current.codo,
          targetValuesRef.current.codo,
          easedProgress
        );
        const newHombro = lerp(
          startValuesRef.current.hombro,
          targetValuesRef.current.hombro,
          easedProgress
        );

        setMano(newMano);
        setCodo(newCodo);
        setHombro(newHombro);

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animateTransition);
        } else {
          // Transición completada, actualizar valores de inicio para la siguiente
          startValuesRef.current = {
            mano: targetValuesRef.current.mano,
            codo: targetValuesRef.current.codo,
            hombro: targetValuesRef.current.hombro,
          };

          currentStep++;
          setTimeout(() => {
            if (currentStep < maxLength) {
              animateStep();
            } else {
              setReproduciendo(false);
            }
          }, 100); // Pequeña pausa entre pasos
        }
      };

      animationRef.current = requestAnimationFrame(animateTransition);
    };

    animateStep();
  };

  // Animación discreta para 2D (mantiene la lógica original)
  const animateDiscrete2D = () => {
    if (modo === "paralelo") {
      const manoMovs = movimientos.filter((m) => m.parte === "Mano");
      const codoMovs = movimientos.filter((m) => m.parte === "Codo");
      const hombroMovs = movimientos.filter((m) => m.parte === "Hombro");

      let i = 0;
      const interval = setInterval(() => {
        if (manoMovs[i]) setMano(manoMovs[i].valor);
        if (codoMovs[i]) setCodo(codoMovs[i].valor);
        if (hombroMovs[i]) setHombro(hombroMovs[i].valor);

        i++;
        if (
          i >= Math.max(manoMovs.length, codoMovs.length, hombroMovs.length)
        ) {
          clearInterval(interval);
          setTimeout(() => setReproduciendo(false), 500);
        }
      }, 800 * velocidad);
    } else {
      // Secuencial
      let i = 0;
      const interval = setInterval(() => {
        const mov = movimientos[i];
        if (mov.parte === "Mano") setMano(mov.valor);
        if (mov.parte === "Codo") setCodo(mov.valor);
        if (mov.parte === "Hombro") setHombro(mov.valor);

        i++;
        if (i >= movimientos.length) {
          clearInterval(interval);
          setTimeout(() => setReproduciendo(false), 500);
        }
      }, 400);
    }
  };

  const resetMovimientos = () => {
    // Cancelar cualquier animación en curso
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    setMano(0);
    setCodo(0);
    setHombro(0);
    setReproduciendo(false);
    currentStepRef.current = 0;
    startValuesRef.current = { mano: 0, codo: 0, hombro: 0 };
  };

  const reproducir = () => {
    if (!movimientos.length || reproduciendo) return;
    setReproduciendo(true);

    // Cancelar animación previa si existe
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    // Usar animación fluida para 3D, discreta para 2D
    if (vista3D && modo === "paralelo") {
      animateSmooth3D(movimientos);
    } else {
      animateDiscrete2D();
    }
  };

  // Cleanup al desmontar componente
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div className="max-w-6xl mx-auto bg-gray-800 p-8 rounded-xl mt-10 shadow-lg text-white">
      <h2 className="text-3xl font-bold mb-6 text-center">
        Visualizador de Movimiento del Brazo Robótico
      </h2>

      {/* Panel de controles principales */}
      <div className="flex flex-wrap justify-center gap-4 mb-8">
        <button
          onClick={reproducir}
          className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold disabled:opacity-50 transition-colors duration-200"
          disabled={reproduciendo}
        >
          {reproduciendo ? "REPRODUCIENDO..." : "▶️ EMPEZAR"}
        </button>

        <button
          onClick={resetMovimientos}
          className="bg-red-600 hover:bg-red-700 px-6 py-3 rounded-lg font-semibold disabled:opacity-50 transition-colors duration-200"
          disabled={reproduciendo}
        >
          🔄 RESET
        </button>

        <select
          value={modo}
          onChange={(e) => setModo(e.target.value)}
          className="bg-gray-700 text-white rounded-lg px-4 py-3 border border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
          disabled={reproduciendo}
        >
          <option value="paralelo">📊 Reproducción Paralela</option>
          <option value="secuencial">🔄 Reproducción Secuencial</option>
        </select>

        {modo === "paralelo" && (
          <select
            value={velocidad}
            onChange={(e) => setVelocidad(Number(e.target.value))}
            className="bg-gray-700 text-white rounded-lg px-4 py-3 border border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
            disabled={reproduciendo}
          >
            <option value={2}>🐌 Lenta</option>
            <option value={1}>⚡ Media</option>
            <option value={0.5}>🚀 Rápida</option>
          </select>
        )}
      </div>

      {/* Toggle para vista 2D/3D */}
      <div className="flex justify-center mb-8">
        <div className="bg-gray-700 p-1 rounded-lg flex gap-1">
          <button
            onClick={() => setVista3D(false)}
            className={`px-6 py-2 rounded-md font-semibold transition-all duration-300 ${
              !vista3D
                ? "bg-blue-600 text-white shadow-lg"
                : "text-gray-300 hover:text-white hover:bg-gray-600"
            }`}
          >
            📐 Vista 2D
          </button>
          <button
            onClick={() => setVista3D(true)}
            className={`px-6 py-2 rounded-md font-semibold transition-all duration-300 ${
              vista3D
                ? "bg-purple-600 text-white shadow-lg"
                : "text-gray-300 hover:text-white hover:bg-gray-600"
            }`}
          >
            🎯 Vista 3D
          </button>
        </div>
      </div>

      {/* Información del estado actual */}
      <div className="bg-gray-700 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-yellow-400 font-semibold">
              Movimientos Cargados
            </p>
            <p className="text-2xl font-bold">{movimientos.length}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-green-400 font-semibold">Modo de Reproducción</p>
            <p className="text-lg capitalize">{modo}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-blue-400 font-semibold">Vista Actual</p>
            <p className="text-lg">{vista3D ? "3D" : "2D"}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-purple-400 font-semibold">Animación</p>
            <p className="text-lg">
              {vista3D && modo === "paralelo" ? "Fluida" : "Discreta"}
            </p>
          </div>
        </div>
      </div>

      {/* Gauges */}
      {(!vista3D || window.innerWidth > 768) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <Gauge label="Mano" value={mano} />
          <Gauge label="Codo" value={codo} />
          <Gauge label="Hombro" value={hombro} />
        </div>
      )}

      {/* Visualización del Brazo Robótico */}
      <div className="bg-gray-900 rounded-xl p-6 shadow-inner">
        <h3 className="text-xl font-semibold mb-4 text-center">
          {vista3D ? "🎯 Visualización 3D" : "📐 Visualización 2D"}
        </h3>

        {vista3D ? (
          <div className="flex justify-center">
            <RobotArm3D mano={mano} codo={codo} hombro={hombro} />
          </div>
        ) : (
          <RobotArm mano={mano} codo={codo} hombro={hombro} />
        )}

        {/* Información adicional */}
        {vista3D && (
          <div className="mt-4 text-center text-sm text-gray-400">
            <p>💡 Usa el mouse para rotar la cámara</p>
            <p>🔍 Usa la rueda del mouse para hacer zoom</p>
          </div>
        )}
      </div>

      {/* Información de depuración */}
      {process.env.NODE_ENV === "development" && (
        <div className="mt-6 bg-gray-700 rounded-lg p-4">
          <h4 className="text-lg font-semibold mb-2">🔧 Info de Depuración</h4>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
            <div>
              <p className="text-gray-400">Hombro:</p>
              <p className="font-mono text-yellow-400">{hombro.toFixed(1)}°</p>
            </div>
            <div>
              <p className="text-gray-400">Codo:</p>
              <p className="font-mono text-blue-400">{codo.toFixed(1)}°</p>
            </div>
            <div>
              <p className="text-gray-400">Mano:</p>
              <p className="font-mono text-green-400">{mano.toFixed(1)}°</p>
            </div>
            <div>
              <p className="text-gray-400">Estado:</p>
              <p className="font-mono text-white">
                {reproduciendo ? "Activo" : "Parado"}
              </p>
            </div>
            <div>
              <p className="text-gray-400">Interpolación:</p>
              <p className="font-mono text-purple-400">
                {vista3D && modo === "paralelo" ? "Activa" : "Inactiva"}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlaybackPanel;
