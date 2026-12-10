import { useEffect, useState } from "react";
import {
  Users,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";

const permissionOptions = [
  {
    value: "dashboard_chart",
    label: "Dashboard Chart",
  },
  {
    value: "dashboard_table",
    label: "Dashboard Table",
  },
  {
    value: "component_library",
    label: "Component Library",
  },
  {
    value: "user_management",
    label: "User Management",
  },
];

const officeOptions = ["Jakarta", "Surabaya"];

const initialForm = {
  username: "",
  full_name: "",
  password: "",
  permissions: [],
  offices: [],
};

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // ambil daftar user dari backend
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users");
      setUsers(response.data.data || []);
    } catch (err) {
      console.error("Users API error:", err);

      setError(
        err.response?.status === 403
          ? "Kamu tidak memiliki akses untuk mengelola user."
          : "Gagal mengambil daftar user."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // buka form untuk menambahkan user
  const handleAdd = () => {
    setEditingUser(null);
    setForm(initialForm);
    setFormError("");
    setShowForm(true);
  };

  // buka form dengan data user yang dipilih
  const handleEdit = (user) => {
    setEditingUser(user);

    setForm({
      username: user.username || "",
      full_name: user.full_name || "",
      password: "",
      permissions: user.permissions || [],
      offices: user.offices || [],
    });

    setFormError("");
    setShowForm(true);
  };

  // mengatur pilihan permission dan office
  const handleCheckbox = (field, value, checked) => {
    setForm((prev) => ({
      ...prev,
      [field]: checked
        ? [...prev[field], value]
        : prev[field].filter((item) => item !== value),
    }));
  };

  // nyimpen user baru atau perubahan user
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setFormError("");

    try {
      const payload = {
        username: form.username,
        full_name: form.full_name,
        permissions: form.permissions,
        offices: form.offices,
      };

      // password hanya dikirim jika diisi
      if (form.password) {
        payload.password = form.password;
      }

      if (editingUser) {
        await api.put(`/users/${editingUser.id}`, payload);
      } else {
        await api.post("/users", payload);
      }

      setShowForm(false);
      setEditingUser(null);
      setForm(initialForm);

      await fetchUsers();
    } catch (err) {
      console.error("Save user error:", err);

      setFormError(
        err.response?.data?.message ||
          "Gagal menyimpan data user. Periksa kembali input kamu."
      );
    } finally {
      setSaving(false);
    }
  };

  // apus user
  const handleDelete = async (user) => {
    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus user ${user.username}?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/users/${user.id}`);
      await fetchUsers();
    } catch (err) {
      console.error("Delete user error:", err);

      alert(
        err.response?.data?.message ||
          "Gagal menghapus user."
      );
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingUser(null);
    setForm(initialForm);
    setFormError("");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Heading */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              User Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage users, permissions, and office access.
            </p>
          </div>

          <button
            onClick={handleAdd}
            className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200"
          >
            <Plus size={17} />
            Add User
          </button>
        </div>

        {/* User Table */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Users size={18} />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                User List
              </h2>
              <p className="text-xs text-slate-500">
                {users.length} registered users
              </p>
            </div>
          </div>

          {loading ? (
            <p className="p-10 text-center text-sm text-slate-500">
              Loading users...
            </p>
          ) : error ? (
            <p className="p-10 text-center text-sm text-red-600">
              {error}
            </p>
          ) : users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">User</th>
                    <th className="px-5 py-3 font-medium">Username</th>
                    <th className="px-5 py-3 font-medium">Permissions</th>
                    <th className="px-5 py-3 font-medium">Office Access</th>
                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className="border-t border-slate-100 transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-3.5 font-medium text-slate-800">
                        {user.full_name}
                      </td>

                      <td className="px-5 py-3.5 text-slate-600">
                        {user.username}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex max-w-xs flex-wrap gap-1.5">
                          {user.permissions?.map((permission) => (
                            <span
                              key={permission}
                              className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                            >
                              {permission}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="px-5 py-3.5 text-slate-600">
                        {user.offices?.join(", ") || "-"}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleEdit(user)}
                            title="Edit user"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleDelete(user)}
                            title="Delete user"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="p-10 text-center text-sm text-slate-500">
              No users found.
            </p>
          )}
        </section>

        {/* Add / Edit Form Modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm">
            <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-xl">
              <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    {editingUser ? "Edit User" : "Add New User"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Set user information and access permissions.
                  </p>
                </div>

                <button
                  onClick={closeForm}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="max-h-[65vh] space-y-6 overflow-y-auto px-6 py-5">
                  {/* User Information */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      User Information
                    </h3>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={form.full_name}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            full_name: e.target.value,
                          })
                        }
                        placeholder="Enter full name"
                        required
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Username
                      </label>
                      <input
                        type="text"
                        value={form.username}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            username: e.target.value,
                          })
                        }
                        placeholder="Enter username"
                        required
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Password
                      </label>
                      <input
                        type="password"
                        value={form.password}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            password: e.target.value,
                          })
                        }
                        placeholder={
                          editingUser
                            ? "Leave blank to keep current password"
                            : "Enter password"
                        }
                        required={!editingUser}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                      />

                      {editingUser && (
                        <p className="mt-1.5 text-xs text-slate-400">
                          Leave blank if you do not want to change the password.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Permissions */}
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Feature Permissions
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Select which features this user can access.
                      </p>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {permissionOptions.map((permission) => (
                        <label
                          key={permission.value}
                          className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm transition hover:border-slate-300 hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={form.permissions.includes(
                              permission.value
                            )}
                            onChange={(e) =>
                              handleCheckbox(
                                "permissions",
                                permission.value,
                                e.target.checked
                              )
                            }
                            className="h-4 w-4 rounded border-slate-300 accent-slate-900"
                          />
                          <span className="text-slate-700">
                            {permission.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Office Access */}
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Office Access
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Select which office data this user can access.
                      </p>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {officeOptions.map((office) => (
                        <label
                          key={office}
                          className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm transition hover:border-slate-300 hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={form.offices.includes(office)}
                            onChange={(e) =>
                              handleCheckbox(
                                "offices",
                                office,
                                e.target.checked
                              )
                            }
                            className="h-4 w-4 rounded border-slate-300 accent-slate-900"
                          />
                          <span className="text-slate-700">
                            {office}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {formError && (
                    <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                      {formError}
                    </p>
                  )}
                </div>

                {/* Form Actions */}
                <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
                  <button
                    type="button"
                    onClick={closeForm}
                    disabled={saving}
                    className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Save size={16} />
                    {saving
                      ? "Saving..."
                      : editingUser
                        ? "Save Changes"
                        : "Create User"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default UserManagement;
