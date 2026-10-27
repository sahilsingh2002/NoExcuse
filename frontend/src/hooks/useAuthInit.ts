import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { changeUser } from '../redux/slices/userSlice';

export const useAuthInit = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  // 1. Global Axios Interceptor to catch 401/403 anywhere in the app
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
          const isAuthCheck = error.config?.url?.includes('/api/auth/authenticate');
          if (!isAuthCheck) {
            // Clear user from Redux state
            dispatch(changeUser({ username: "", email: "", name: "" }));
            // Redirect to login page if not already on public/auth routes
            if (window.location.pathname !== '/login' && window.location.pathname !== '/signup' && window.location.pathname !== '/') {
              navigate('/login');
            }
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
