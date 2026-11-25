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

export async function fetchTasks(fallbackTasks) {
  try {
    const data = await request('/tasks', { method: 'GET' });
    return Array.isArray(data) ? data : fallbackTasks;
  } catch {
    return fallbackTasks;
  }
}

export async function createTask(payload) {
  try {
    return await request('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch {
    return {
      ...payload,
      id: `task-${Date.now()}`,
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
      role: payload.role,
      offlineDemo: true,
    };
  }
}

export async function createTeam(payload) {
  try {
    return await request('/teams', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch {
    return {
      id: `team-${Date.now()}`,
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
