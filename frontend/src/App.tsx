import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from "./components/theme-provider";
import { 
  Login_page, 
  Signup_page, 
  Home_page, 
  GoalCreation_page, 
  Roadmap_page,
  MyDay_page,
  Analytics_page,
  WeeklyReview_page
} from './pages';
import './App.css';
import { useSelector } from 'react-redux';
import LoadingSpinner from './components/LoadingSpinner';
import { RootState } from './redux/store';
import { UserState } from './redux/slices/userSlice';
import Lander from './pages/Lander';
import { useAuthInit } from './hooks/useAuthInit';
import { Toaster } from './components/ui/sonner';
import { syncTimeZone } from './lib/user';

function App() {
  const { isLoading } = useAuthInit();
  const userdetails = useSelector<RootState, UserState>(state => state.user);
  const isLoggedIn = userdetails && userdetails.username && userdetails.username.length > 0;

  useEffect(() => {
    if (isLoggedIn) syncTimeZone();
  }, [isLoggedIn]);

  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <Toaster richColors position="top-right" />
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <Routes>
          {/* Public / Auth Routes (Redirect to home if already logged in) */}
          <Route path='/login' element={isLoggedIn ? <Navigate to="/home" replace /> : <Login_page />} />
          <Route path='/signup' element={isLoggedIn ? <Navigate to="/home" replace /> : <Signup_page />} />
          <Route path='/' element={<Lander />} />

          {/* Protected Routes (Redirect to login if NOT logged in) */}
          <Route path='/home' element={isLoggedIn ? <Home_page /> : <Navigate to="/login" replace />} />
          <Route path='/goals/create' element={isLoggedIn ? <GoalCreation_page /> : <Navigate to="/login" replace />} />
          <Route path='/goals/:goalId' element={isLoggedIn ? <Roadmap_page /> : <Navigate to="/login" replace />} />
          <Route path='/my-day' element={isLoggedIn ? <MyDay_page /> : <Navigate to="/login" replace />} />
          <Route path='/analytics' element={isLoggedIn ? <Analytics_page /> : <Navigate to="/login" replace />} />
          <Route path='/weekly-review' element={isLoggedIn ? <WeeklyReview_page /> : <Navigate to="/login" replace />} />

          {/* Catch-all fallback */}
          <Route path='*' element={<Navigate to={isLoggedIn ? "/home" : "/"} replace />} />
        </Routes>
      )}
    </ThemeProvider>
  );
}

export default App;
