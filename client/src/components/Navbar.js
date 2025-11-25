import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const activeClass =
    "text-white bg-blue-700 px-3 py-2 rounded shadow-md transition duration-300 ease-in-out";

  const inactiveClass =
    "text-blue-700 hover:bg-blue-200 px-3 py-2 rounded transition duration-300 ease-in-out";

  return (
    <nav className="p-4 bg-white border-b border-gray-300 shadow-sm sticky top-0 z-50">
      <div className="flex justify-between items-center max-w-7xl mx-auto">
        <div className="flex space-x-6">
          <NavLink
            to="/"
            className={({ isActive }) => (isActive ? activeClass : inactiveClass)}
            end
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/clients"
            className={({ isActive }) => (isActive ? activeClass : inactiveClass)}
          >
            Clients
          </NavLink>
          <NavLink
            to="/tasks"
            className={({ isActive }) => (isActive ? activeClass : inactiveClass)}
          >
            Tasks
          </NavLink>
          <NavLink
            to="/activities"
            className={({ isActive }) => (isActive ? activeClass : inactiveClass)}
          >
            Activity Log
          </NavLink>
        </div>
        <button
          onClick={handleLogout}
          className="bg-red-600 text-white px-4 py-2 rounded shadow hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 transition duration-300 ease-in-out"
          aria-label="Logout"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
