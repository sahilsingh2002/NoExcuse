import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { changeUser } from '../redux/slices/userSlice';

export const useAuthInit = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  // 1. Global Axios Interceptor to catch 401 anywhere in the app
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        const url = error.config?.url || '';
        // Skip auth probe/login endpoints to avoid infinite redirect loops
        if (url.includes('/api/auth/authenticate') || url.includes('/api/auth/login')) {
          return Promise.reject(error);
        }

        if (error.response && error.response.status === 401) {
          // Clear user from Redux state
          dispatch(changeUser({ username: "", email: "", name: "" }));
          // Redirect to login page only if not already on an auth page
          if (window.location.pathname !== '/login' && window.location.pathname !== '/signup') {
            navigate('/login');
          }
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [dispatch, navigate]);

  // 2. Fetch Initial User Session
  useEffect(() => {
    const handleUser = async () => {
      try {
        const result = await axios({
          method: "POST",
          url: '/api/auth/authenticate',
          withCredentials: true,
        });
        
        if (result.data.username && result.data.username.length > 0) {
          dispatch(changeUser(result.data));
        } else {
          dispatch(changeUser({ username: "", email: "", name: "" }));
        }
      } catch (err) {
        console.error("Auth initialization error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    handleUser();
  }, [dispatch]);

  return { isLoading };
};
