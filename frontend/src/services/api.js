const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

async function rawFetch(path, options = {}) {
  return fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
}

async function request(path, options = {}, allowRefresh = true) {
  let response = await rawFetch(path, options);

  if (
    response.status === 401 &&
    allowRefresh &&
    !path.startsWith('/auth/login') &&
    !path.startsWith('/auth/refresh')
  ) {
    const refreshResponse = await rawFetch('/auth/refresh', { method: 'POST' });
    if (refreshResponse.ok) {
      response = await rawFetch(path, options);
    }
  }

  if (!response.ok) {
    let detail = `Erro na requisição (${response.status})`;
    try {
      const errBody = await response.json();
      if (errBody?.message) {
        detail = Array.isArray(errBody.message) ? errBody.message.join(', ') : errBody.message;
      }
    } catch {
      // ignora resposta não-JSON
    }
    const error = new Error(detail);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export async function loginUser(payload) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  }, false);
}

export async function logoutUser() {
  return request('/auth/logout', { method: 'POST' }, false);
}

export async function fetchCurrentUser() {
  try {
    return await request('/auth/me', { method: 'GET' });
  } catch {
    return null;
  }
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
  } catch (error) {
    if (error.status && error.status < 500 && error.status !== 401) {
      throw error;
    }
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
  } catch (error) {
    if (error.status && error.status < 500) {
      throw error;
    }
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
  } catch (error) {
    if (error.status && error.status < 500 && error.status !== 401) {
      throw error;
    }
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
