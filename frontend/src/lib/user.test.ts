import axios from 'axios';
import { vi, Mock } from 'vitest';
import { syncTimeZone } from './user';

vi.mock('axios');

describe('syncTimeZone', () => {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    (axios.patch as Mock).mockResolvedValue({});
  });

  test('patches and stores tz when localStorage empty', async () => {
    await syncTimeZone();
    expect(axios.patch).toHaveBeenCalledWith('/api/users/me/timezone', { timeZone: tz }, { withCredentials: true });
    expect(localStorage.getItem('noexcuse.tz')).toBe(tz);
  });

  test('skips when same tz already stored', async () => {
    localStorage.setItem('noexcuse.tz', tz);
    await syncTimeZone();
    expect(axios.patch).not.toHaveBeenCalled();
  });

  test('does not store tz when patch fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    (axios.patch as Mock).mockRejectedValue(new Error('x'));
    await syncTimeZone();
    expect(localStorage.getItem('noexcuse.tz')).toBeNull();
  });
});
