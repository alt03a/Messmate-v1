import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Index from './pages/Index';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AuthCallback from './pages/AuthCallback';
import SelectHostel from './pages/SelectHostel';
import NotFound from './pages/NotFound';
import { AuthProvider, rolePath } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';

const queryClient = new QueryClient();

const HomeRedirect = () => {
  const { loading, user, role, memberships, membership } = useAuth();
  if (loading) return <main className="min-h-screen grid place-items-center">Restoring session…</main>;
  if (!user) return <Navigate to="/login" replace />;
  if (memberships.length > 1 && !membership) return <Navigate to="/select-hostel" replace />;
  if (!role) return <Navigate to="/login" replace />;
  return <Navigate to={rolePath(role)} replace />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/login/:role" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/select-hostel" element={<SelectHostel />} />
            <Route element={<ProtectedRoute allowedRoles={['owner']} />}><Route path="/owner" element={<Index />} /></Route>
            <Route element={<ProtectedRoute allowedRoles={['manager']} />}><Route path="/manager" element={<Index />} /></Route>
            <Route element={<ProtectedRoute allowedRoles={['kitchen_staff']} />}><Route path="/kitchen" element={<Index />} /></Route>
            <Route element={<ProtectedRoute allowedRoles={['resident']} />}><Route path="/resident" element={<Index />} /></Route>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
