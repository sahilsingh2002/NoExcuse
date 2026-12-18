import axios from 'axios';

export const updateTimeZone = async (timeZone: string): Promise<void> => {
  await axios.patch('/api/users/me/timezone', { timeZone }, { withCredentials: true });
};

export const syncTimeZone = async (): Promise<void> => {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (tz && localStorage.getItem('noexcuse.tz') !== tz) {
    try {
      await updateTimeZone(tz);
      localStorage.setItem('noexcuse.tz', tz);
    } catch (e) {
      console.error('Failed to sync time zone', e);
    }
  }
};
