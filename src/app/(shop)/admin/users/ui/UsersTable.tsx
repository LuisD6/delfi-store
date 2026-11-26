'use client';

import { changeUserRole } from "@/actions";
import { useState } from "react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface Props {
  users: User[];
}

export const UsersTable = ({ users }: Props) => {
  const [userList, setUserList] = useState<User[]>(users);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const onRoleChange = async (userId: string, newRole: string) => {
    setUpdatingId(userId);
    const result = await changeUserRole(userId, newRole);

    if (result.ok) {
      setUserList((prev) =>
        prev.map((user) => (user.id === userId ? { ...user, role: newRole } : user))
      );
    } else {
      alert(result.message || "Error al actualizar el rol");
    }
    setUpdatingId(null);
  };

  return (
    <div className="overflow-x-auto bg-white rounded-xl shadow border border-gray-100">
      <table className="min-w-full text-left">
        <thead className="bg-gray-50 border-b border-gray-100 text-gray-700">
          <tr>
            <th scope="col" className="text-sm font-semibold px-6 py-4">#</th>
            <th scope="col" className="text-sm font-semibold px-6 py-4">Nombre Completo</th>
            <th scope="col" className="text-sm font-semibold px-6 py-4">Correo Electrónico</th>
            <th scope="col" className="text-sm font-semibold px-6 py-4">Rol</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {userList.map((user, index) => (
            <tr
              key={user.id}
              className="hover:bg-gray-50/50 transition-colors"
            >
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {index + 1}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-800">
                {user.name}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                {user.email}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <div className="flex items-center gap-2">
                  <select
                    value={user.role}
                    disabled={updatingId === user.id}
                    onChange={(e) => onRoleChange(user.id, e.target.value)}
                    className="w-36 p-1.5 border border-gray-200 rounded bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    <option value="user">Usuario</option>
                    <option value="admin">Administrador</option>
                  </select>
                  {updatingId === user.id && (
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
