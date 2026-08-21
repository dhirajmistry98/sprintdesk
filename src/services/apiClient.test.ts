import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import apiClient from './apiClient';
import { useAuthStore } from '@/stores/authStore';
import { localStorageSimulator } from '@/utils/localStorageSimulator';

describe('apiClient', () => {
  let mock: MockAdapter;

  beforeEach(() => {
    mock = new MockAdapter(apiClient);
    useAuthStore.setState({ accessToken: 'valid-token' });
    localStorageSimulator.setItem('refreshToken', 'valid-refresh-token');
  });

  afterEach(() => {
    mock.restore();
    localStorageSimulator.removeItem('refreshToken');
    useAuthStore.setState({ accessToken: null });
  });

  it('should attach access token to request headers', async () => {
    mock.onGet('/test').reply(200, { success: true });

    const response = await apiClient.get('/test');
    expect(response.config.headers.Authorization).toBe('Bearer valid-token');
  });

  it('should refresh token on 401 response', async () => {
    useAuthStore.setState({ accessToken: 'expired-token' });

    // Mock the /test endpoint to fail with 401 on first try, succeed on second
    mock.onGet('/test').replyOnce(401);
    mock.onGet('/test').reply(200, { success: true });

    // Mock the refresh endpoint
    const mockAxios = new MockAdapter(axios);
    mockAxios.onPost('https://dummyjson.com/auth/refresh').reply(200, {
      accessToken: 'new-valid-token',
      expiresIn: 60,
    });

    const response = await apiClient.get('/test');

    expect(response.status).toBe(200);
    expect(response.config.headers.Authorization).toBe('Bearer new-valid-token');
    expect(useAuthStore.getState().accessToken).toBe('new-valid-token');
    
    mockAxios.restore();
  });

  it('should logout on refresh failure', async () => {
    useAuthStore.setState({ accessToken: 'expired-token' });

    mock.onGet('/test').replyOnce(401);

    // Mock the refresh endpoint to fail
    const mockAxios = new MockAdapter(axios);
    mockAxios.onPost('https://dummyjson.com/auth/refresh').reply(401);

    // Provide a fake location to avoid reloading tests
    const originalLocation = window.location;
    Object.defineProperty(window, 'location', {
      value: { href: '' },
      writable: true
    });

    try {
      await apiClient.get('/test');
    } catch (e) {
      // Expected to fail
    }

    expect(window.location.href.endsWith('/login')).toBe(true);
    expect(useAuthStore.getState().accessToken).toBeNull();
    
    // Restore
    Object.defineProperty(window, 'location', {
      value: originalLocation,
      writable: true
    });
    mockAxios.restore();
  });
});
