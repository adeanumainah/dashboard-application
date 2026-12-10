import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";

function Dashboard() {
  const [chartData, setChartData] = useState([]);
  const [tableData, setTableData] = useState([]);

  const [chartError, setChartError] = useState("");
  const [tableError, setTableError] = useState("");

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);

      const results = await Promise.allSettled([
        api.get("/dashboard/chart"),
        api.get("/dashboard/table"),
      ]);

      // olah response chart
      if (results[0].status === "fulfilled") {
        const response = results[0].value.data;
        const data = response.data || [];

        if (data.length > 0) {
          // ambil nama kantor sesuai data yang diterima dari API
          const offices = [
            ...new Set(data.map((item) => item.nama_kantor)),
          ];

          const categories = ["Pembelian", "Penjualan"];

          // buat data grafik dinamis
          const formattedChart = categories.map((kategori) => {
            const row = { kategori };

            offices.forEach((office) => {
              row[office] = 0;
            });

            return row;
          });

          data.forEach((item) => {
            const target = formattedChart.find(
              (row) => row.kategori === item.kategori
            );

            if (target) {
              target[item.nama_kantor] = Number(item.total);
            }
          });

          setChartData(formattedChart);
        } else {
          setChartData([]);
        }
      } else {
        const status = results[0].reason.response?.status;

        setChartError(
          status === 403
            ? "Kamu tidak memiliki akses untuk melihat grafik."
            : "Gagal mengambil data grafik."
        );
      }

      // ngolah response Table
      if (results[1].status === "fulfilled") {
        const response = results[1].value.data;
        setTableData(response.data || []);
      } else {
        const status = results[1].reason.response?.status;

        setTableError(
          status === 403
            ? "Kamu tidak memiliki akses untuk melihat tabel."
            : "Gagal mengambil data tabel."
        );
      }

      setLoading(false);
    };

    fetchDashboard();
  }, []);

  // format tanggal tanpa menggeser tanggal dari database
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  // ambil daftar kantor dari data grafik
  const offices =
    chartData.length > 0
      ? Object.keys(chartData[0]).filter(
          (key) => key !== "kategori"
        )
      : [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Dashboard Heading */}
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor purchase and sales data from all accessible offices.
          </p>
        </div>

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading dashboard data...
          </div>
        ) : (
          <>
            {/* Chart Section */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-6">
                <h2 className="text-base font-semibold text-slate-900">
                  Purchase & Sales Overview
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Comparison by office and transaction category.
                </p>
              </div>

              {chartError ? (
                <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
                  {chartError}
                </p>
              ) : chartData.length > 0 ? (
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{
                        top: 10,
                        right: 20,
                        left: 0,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#e2e8f0"
                      />

                      <XAxis
                        dataKey="kategori"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 12, fill: "#64748b" }}
                      />

                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 12, fill: "#64748b" }}
                      />

                      <Tooltip
                        contentStyle={{
                          borderRadius: 8,
                          border: "1px solid #e2e8f0",
                          fontSize: 12,
                        }}
                      />
                      <Legend
                        wrapperStyle={{ fontSize: 12 }}
                        iconType="circle"
                      />

                      {offices.map((office, idx) => (
                        <Bar
                          key={office}
                          dataKey={office}
                          fill={["#0f172a", "#64748b", "#94a3b8", "#cbd5e1"][idx % 4]}
                          radius={[4, 4, 0, 0]}
                        />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No chart data available.
                </p>
              )}
            </section>

            {/* Table Section */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-6">
                <h2 className="text-base font-semibold text-slate-900">
                  Transaction Data
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  List of purchase and sales transactions.
                </p>
              </div>

              {tableError ? (
                <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
                  {tableError}
                </p>
              ) : tableData.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                        <th className="px-4 py-3 font-medium">No.</th>
                        <th className="px-4 py-3 font-medium">Office</th>
                        <th className="px-4 py-3 font-medium">Category</th>
                        <th className="px-4 py-3 font-medium">Amount</th>
                        <th className="px-4 py-3 font-medium">Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {tableData.map((item, index) => (
                        <tr
                          key={item.id}
                          className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                        >
                          <td className="px-4 py-3.5 text-slate-500">
                            {index + 1}
                          </td>

                          <td className="px-4 py-3.5 font-medium text-slate-800">
                            {item.nama_kantor}
                          </td>

                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                item.kategori === "Pembelian"
                                  ? "bg-blue-50 text-blue-700"
                                  : "bg-emerald-50 text-emerald-700"
                              }`}
                            >
                              {item.kategori}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 font-medium text-slate-800">
                            {Number(item.jumlah).toLocaleString("id-ID")}
                          </td>

                          <td className="px-4 py-3.5 text-slate-500">
                            {formatDate(item.tanggal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No transaction data available.
                </p>
              )}
            </section>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Dashboard;
