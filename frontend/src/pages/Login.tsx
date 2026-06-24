import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Building2, ArrowLeft } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import PranavaLogo from '@/components/ui/PranavaLogo';
import { useAuthStore } from '@/stores/authStore';
import { authApi } from '@/lib/api';

type UserRole = 'citizen' | 'enterprise';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<UserRole>('citizen');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const { body, documentElement } = document;
    body.classList.add('overflow-hidden');
    documentElement.classList.add('overflow-hidden');
    return () => {
      body.classList.remove('overflow-hidden');
      documentElement.classList.remove('overflow-hidden');
    };
  }, []);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    company: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      let response;

      if (isLogin) {
        response = await authApi.login(formData.email, formData.password);
      } else {
        response = await authApi.register(
          formData.email,
          formData.password,
          formData.name,
          role
        );
      }

      const { user, access_token } = response.data;
      login(user, access_token);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen flex relative overflow-hidden bg-gradient-to-br from-green-50 via-teal-50 to-emerald-100">
      {/* Background Blobs for Glassmorphism Effect */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-200/50 blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-teal-200/50 blur-3xl"></div>
      <div className="absolute top-[20%] right-[20%] w-[30%] h-[30%] rounded-full bg-green-200/50 blur-3xl"></div>

      <Link
        to="/"
        className="fixed left-4 top-4 z-30 inline-flex items-center gap-2 rounded-full border border-[#1a4a2e]/15 bg-white/70 px-3 py-2 shadow-sm backdrop-blur-md transition-colors hover:bg-white/85"
      >
        <PranavaLogo className="h-6 w-auto" />
      </Link>

      {/* Left Side - Visual */}
      <div className="hidden lg:flex lg:w-1/2 relative z-10 bg-gradient-to-br from-[#0f3d28] via-[#165337] to-[#1c6946] backdrop-blur-sm border-r border-white/10">
        <div className="relative z-10 flex flex-col justify-center px-16 w-full h-full">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="p-10 rounded-3xl bg-white/14 backdrop-blur-2xl border border-white/22 shadow-[0_26px_70px_rgba(6,18,12,0.45)]"
          >
            <div className="flex items-center gap-3 mb-12">
              <div className="rounded-xl border border-white/20 bg-[#0f3a27]/70 p-2 shadow-[0_8px_18px_rgba(0,0,0,0.25)] flex items-center justify-center">
                <PranavaLogo className="h-10 w-auto" />
              </div>
            </div>
            
            <h1 className="font-display font-extrabold text-display-md mb-6 leading-tight text-white">
              Urban Intelligence
              <br />
              <span className="text-[#9fe437]">For Indian Cities</span>
            </h1>
            <p className="text-body-lg text-white/85 max-w-md">
              Join thousands of citizens and enterprises monitoring traffic, air quality, and carbon emissions across Uttar Pradesh.
            </p>

            <div className="mt-10 grid gap-4">
              {[
                { stat: '12', label: 'Major Intersections Monitored' },
                { stat: 'LIVE', label: 'Real-time AQI + Traffic Data' },
                { stat: 'SEBI', label: 'BRSR Compliant Reports' },
              ].map((item, index) => (
                <div key={index} className="group flex items-center gap-4 rounded-2xl border border-white/20 bg-white/14 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition-all hover:bg-white/20">
                  <div className="flex h-16 min-w-[100px] items-center justify-center rounded-xl border border-white/25 bg-[#ffffff1f]">
                    <span className="font-display font-black text-[30px] leading-none text-[#b7f23d]">
                      {item.stat}
                    </span>
                  </div>
                  <p className="text-title-md font-semibold leading-snug text-white">{item.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-4 sm:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <Link to="/" className="fixed right-4 top-4 z-30 inline-flex items-center gap-2 text-body-sm text-[#1a4a2e]/70 hover:text-[#1a4a2e] transition-colors backdrop-blur-md px-4 py-2 rounded-full border border-[#1a4a2e]/12 bg-white/65 shadow-sm">
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </Link>

          <Card variant="elevated" className="p-8 shadow-[0_8px_32px_0_rgba(26,74,46,0.1)] border border-white/60 rounded-3xl bg-white/70 backdrop-blur-xl overflow-visible">
            {/* Role Tabs */}
            <div className="flex gap-2 p-1 bg-white/50 backdrop-blur-md rounded-xl mb-8 border border-white/50 shadow-inner">
              <button
                onClick={() => setRole('citizen')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-body-sm font-medium transition-all ${
                  role === 'citizen'
                    ? 'bg-white shadow-md text-[#1a4a2e]'
                    : 'text-[#1a4a2e]/60 hover:text-[#1a4a2e]'
                }`}
              >
                <User className="w-4 h-4" />
                Citizen
              </button>
              <button
                onClick={() => setRole('enterprise')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-body-sm font-medium transition-all ${
                  role === 'enterprise'
                    ? 'bg-white shadow-md text-[#1a4a2e]'
                    : 'text-[#1a4a2e]/60 hover:text-[#1a4a2e]'
                }`}
              >
                <Building2 className="w-4 h-4" />
                Enterprise
              </button>
            </div>

            {/* Title */}
            <div className="text-center mb-6 text-[#1a4a2e]">
              <h2 className="font-display font-bold text-headline-md mb-2">
                {isLogin ? 'Welcome back' : 'Create account'}
              </h2>
              <p className="text-body-sm opacity-80">
                {isLogin
                  ? `Sign in to your ${role} account`
                  : `Register as a ${role}`}
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-100/80 backdrop-blur-md border border-red-200 text-red-700 rounded-xl text-body-sm flex items-center gap-2">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" autoComplete="on">
              {!isLogin && (
                <div className="bg-white/70 backdrop-blur-sm rounded-xl opacity-95 overflow-visible border border-white/60 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]">
                  <Input
                    id="register-name"
                    name="name"
                    label="Full Name"
                    type="text"
                    autoComplete="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
              )}

              <div className="bg-white/70 backdrop-blur-sm rounded-xl opacity-95 overflow-visible border border-white/60 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]">
                <Input
                  id="auth-email"
                  name={isLogin ? 'username' : 'email'}
                  label="Email Address"
                  type="email"
                  autoComplete={isLogin ? 'username' : 'email'}
                  autoCapitalize="none"
                  autoCorrect="off"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="bg-white/70 backdrop-blur-sm rounded-xl opacity-95 overflow-visible border border-white/60 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]">
                <Input
                  id="auth-password"
                  name="password"
                  label="Password"
                  type="password"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  minLength={6}
                />
              </div>

              {!isLogin && role === 'enterprise' && (
                <div className="bg-white/70 backdrop-blur-sm rounded-xl opacity-95 overflow-visible border border-white/60 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]">
                  <Input
                    id="register-company"
                    name="organization"
                    label="Company Name"
                    type="text"
                    autoComplete="organization"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  />
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-[#1a4a2e] to-[#244f33] hover:from-[#133722] hover:to-[#1a4a2e] text-white shadow-xl shadow-[#1a4a2e]/20 transition-all hover:scale-[1.02] border-0 py-3.5 rounded-xl font-bold text-lg"
                isLoading={isLoading}
                disabled={isLoading}
              >
                {isLoading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
              </Button>
            </form>

            <div className="mt-8 text-center text-[#1a4a2e]/70">
              <p className="text-body-sm">
                {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
                <button
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setError('');
                  }}
                  className="font-medium text-[#1a4a2e] hover:text-[#0a2313] transition-colors hover:underline"
                >
                  {isLogin ? 'Sign up' : 'Sign in'}
                </button>
              </p>
            </div>

            {/* Demo Credentials */}
            {isLogin && (
              <div className="mt-8 p-5 bg-white/40 backdrop-blur-md rounded-2xl border border-white/40">
                <p className="text-body-xs font-semibold text-[#1a4a2e]/60 mb-3 uppercase tracking-wider">Demo Credentials:</p>
                <div className="space-y-2 text-body-sm text-[#1a4a2e]/80">
                  <p><strong className="font-semibold text-[#1a4a2e]">Citizen:</strong> citizen@demo.com / password</p>
                  <p><strong className="font-semibold text-[#1a4a2e]">Enterprise:</strong> enterprise@demo.com / password</p>
                </div>
              </div>
            )}
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
