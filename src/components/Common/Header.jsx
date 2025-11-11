// src/components/common/Header.jsx
import { Link, useLocation } from "react-router-dom";

export default function Header() {
  const { pathname } = useLocation();

  const navItems = [
    { label: "Registrar", path: "/registrar" },
    { label: "Visualizar", path: "/visualizar" },
    { label: "Historial", path: "/historial" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-gray-900 to-gray-800 shadow-md">
      <div className="px-2 flex justify-between items-center">
        {/* Logo + Título */}
        <div className="flex items-center space-x-3">
          <img
            src="../../src/assets/img/logo.png"
            alt="Robot Arm"
            className="h-30 w-30 object-contain"
          />
          <span className="text-white text-xl sm:text-2xl font-bold tracking-wide">
            Brazo Robot
          </span>
        </div>

        {/* Navegación */}
        <nav>
          <ul className="flex space-x-6 sm:space-x-10">
            {navItems.map(({ label, path }) => {
              const isActive = pathname === path;
              return (
                <li key={path}>
                  <Link
                    to={path}
                    className={`text-base sm:text-lg font-medium px-2 py-1 rounded transition-colors duration-200 ${
                      isActive
                        ? "text-blue-400 border-b-2 border-blue-400"
                        : "text-white hover:text-blue-300 hover:border-b hover:border-blue-300"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
