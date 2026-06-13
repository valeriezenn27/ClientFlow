import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password required'),
});
type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      await login(data.email, data.password);
      navigate('/dashboard');
    } catch {
      // toast already shown by axios interceptor
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold">CF</span>
            </div>
            <span className="text-2xl font-bold text-gray-900">ClientFlow</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Welcome back</h2>
          <p className="text-gray-500 mt-1">Sign in to your account</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="label">Email</label>
              <input
                {...register('email')}
                type="email"
                className="input"
                placeholder="you@example.com"
                autoComplete="email"
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="label">Password</label>
              <input
                {...register('password')}
                type="password"
                className="input"
                placeholder="••••••••"
                autoComplete="current-password"
              />
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
              )}
            </div>
            <button type="submit" className="btn-primary w-full" disabled={isLoading}>
              {isLoading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-gray-200">
            <p className="text-sm text-gray-600 text-center mb-3 font-medium">Demo accounts</p>
            <div className="space-y-2 text-xs text-gray-500">
              {[
                { role: 'Admin', email: 'admin@clientflow.dev' },
                { role: 'PM', email: 'pm@clientflow.dev' },
                { role: 'Developer', email: 'dev@clientflow.dev' },
              ].map((d) => (
                <button
                  key={d.email}
                  type="button"
                  onClick={async () => {
                    try {
                      await login(d.email, 'Admin123!');
                      navigate('/dashboard');
                    } catch {
                      toast.error('Demo login failed — is the backend running?');
                    }
                  }}
                  className="w-full flex justify-between items-center px-3 py-2 bg-gray-50 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                >
                  <span className="font-medium text-gray-700">{d.role}</span>
                  <span className="text-gray-500">{d.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 mt-4">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-indigo-600 font-medium hover:text-indigo-700">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
