import { NavLink } from "react-router-dom";
import { LayoutDashboard, Component, Users, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Sidebar({ open, onClose }) {
  const { user } = useAuth();

  const menus = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    {
      name: "Component Library",
      path: "/components",
      icon: Component,
      permission: "component_library",
    },
    {
      name: "User Management",
      path: "/users",
      icon: Users,
      permission: "user_management",
    },
  ];

  const filteredMenus = menus.filter((menu) => {
    if (!menu.permission) return true;
    return user?.permissions?.includes(menu.permission);
  });

  return (
    <>
      {/* overlay gelap */}
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 md:static md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <span className="text-sm font-bold">A</span>
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight text-slate-900">
                Alexa Dashboard
              </h1>
              <p className="text-xs text-slate-400">Management System</p>
            </div>
          </div>

          {/* tombol close di mobile */}
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 md:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {filteredMenus.map((menu) => {
            const Icon = menu.icon;
            return (
              <NavLink
                key={menu.path}
                to={menu.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`
                }
              >
                <Icon size={18} />
                {menu.name}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 px-6 py-4">
          <p className="text-xs text-slate-400">Internal use only</p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;