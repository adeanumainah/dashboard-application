import { useEffect, useState } from "react";
import {
  MousePointer2,
  Type,
  CreditCard,
  Table,
  Layout,
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";

const componentIcons = {
  Button: MousePointer2,
  Input: Type,
  Card: CreditCard,
  Table: Table,
  Modal: Layout,
};

function ComponentLibrary() {
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchComponents = async () => {
      try {
        const response = await api.get("/components");

        console.log("Component API:", response.data);

        setComponents(response.data.data || []);
      } catch (err) {
        console.error("Component API error:", err);

        if (err.response?.status === 403) {
          setError("Kamu tidak memiliki akses ke Component Library.");
        } else {
          setError("Gagal mengambil data komponen.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchComponents();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Component Library
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Explore the available UI components.
          </p>
        </div>

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading components...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
            {error}
          </div>
        ) : components.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {components.map((item, index) => {
              const name =
                typeof item === "string"
                  ? item
                  : item.name || item.nama || item.title || "Component";

              const description =
                typeof item === "object"
                  ? item.description || item.deskripsi || ""
                  : "";

              const Icon = componentIcons[name] || Layout;

              return (
                <div
                  key={item.id || name || index}
                  className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-sm"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700 transition group-hover:bg-slate-900 group-hover:text-white">
                    <Icon size={20} />
                  </div>

                  <h2 className="text-sm font-semibold text-slate-900">
                    {name}
                  </h2>

                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                    {description || `Preview of the ${name} component.`}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No components available.
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default ComponentLibrary;