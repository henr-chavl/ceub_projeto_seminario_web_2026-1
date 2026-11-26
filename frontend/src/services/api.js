const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const message = `Erro na requisição (${response.status})`;
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export async function fetchUsers(fallbackUsers) {
  try {
    const data = await request('/users', { method: 'GET' });
    return Array.isArray(data) ? data : fallbackUsers;
  } catch {
    return fallbackUsers;
  }
}

export async function createUser(payload) {
  try {
    return await request('/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch {
    return {
      ...payload,
      id: `user-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      offlineDemo: true,
    };
  }
}

export async function updateUserStatus(userId, status) {
  try {
    return await request(`/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  } catch {
    return {
      id: userId,
      status,
      offlineDemo: true,
    };
  }
}

export async function registerUser(payload) {
  try {
    return await request('/users/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch {
    return {
      id: `user-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      department: payload.department,
      role: payload.role,
      status: 'Ativo',
      offlineDemo: true,
    };
  }
}

export async function createAccessGroup(payload) {
  try {
    return await request('/access-groups', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch {
    return {
      id: `group-${Date.now()}`,
      ...payload,
      offlineDemo: true,
    };
  }
}

export async function updateProfilePreferences(payload) {
  try {
    return await request('/profile/preferences', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  } catch {
    return {
      ...payload,
      savedAt: new Date().toISOString(),
      offlineDemo: true,
    };
  }
}
