import React, { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, resetAuthState } from '../features/auth/authSlice';
import Button from '../components/Button';
import ErrorMessage from '../components/ErrorMessage';
import toast from 'react-hot-toast';
import { FiMail, FiLock } from 'react-icons/fi';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const { isAuthenticated, isLoading, isError, message } = useSelector(
    (state) => state.auth
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (isAuthenticated) {
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    }
    return () => {
      dispatch(resetAuthState());
    };
  }, [isAuthenticated, navigate, from, dispatch]);

  const onSubmit = (data) => {
    dispatch(loginUser(data));
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-neutral-200/80 shadow-elevated animate-fade-in">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center text-white font-black text-xl shadow-md">
            S
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-heading">
            Sign in to ShopVerse
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500">
            Welcome back! Please enter your details to access your account.
          </p>
        </div>

        {isError && <ErrorMessage message={message} />}

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
              <input
                type="email"
                {...register('email')}
                placeholder="you@example.com"
                className={`w-full pl-10 pr-4 py-2.5 bg-neutral-50 border rounded-xl text-sm text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                  errors.email
                    ? 'border-rose-400 focus:ring-rose-500/20'
                    : 'border-neutral-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
            </div>
            {errors.email && (
              <p className="text-rose-600 text-xs mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
              <input
                type="password"
                {...register('password')}
                placeholder="••••••••"
                className={`w-full pl-10 pr-4 py-2.5 bg-neutral-50 border rounded-xl text-sm text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                  errors.password
                    ? 'border-rose-400 focus:ring-rose-500/20'
                    : 'border-neutral-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
            </div>
            {errors.password && (
              <p className="text-rose-600 text-xs mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Demo Login Shortcut */}
          <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-xs text-neutral-600 space-y-1">
            <span className="font-bold text-neutral-800">Demo Accounts:</span>
            <div className="flex justify-between">
              <span>Customer:</span>
              <code className="text-indigo-600">john@example.com / UserPassword123!</code>
            </div>
            <div className="flex justify-between">
              <span>Admin:</span>
              <code className="text-indigo-600">admin@example.com / AdminPassword123!</code>
            </div>
          </div>

          <Button
            type="submit"
            isLoading={isLoading}
            className="w-full py-3 rounded-xl shadow-md text-sm font-semibold cursor-pointer"
          >
            Sign In
          </Button>
        </form>

        {/* Footer Link */}
        <p className="text-center text-xs text-neutral-500">
          Do not have an account?{' '}
          <Link
            to="/register"
            className="font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
