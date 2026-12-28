import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, NavLink } from 'react-router';
import { registerUser, clearError } from '../authSlice';

const signupSchema = z.object({
  firstName: z.string().min(3, "Minimum character should be 3"),
  emailId: z.string().email("Invalid Email"),
  password: z.string()
    .min(8, "At least 8 characters")
    .regex(/[a-z]/, "Add a lowercase letter")
    .regex(/[A-Z]/, "Add an uppercase letter")
    .regex(/[0-9]/, "Add a number")
    .regex(/[^A-Za-z0-9]/, "Add a symbol")
});

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(signupSchema) });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
  return () => {
    dispatch(clearError());
  };
}, [dispatch]);

  const onSubmit = (data) => {
    dispatch(registerUser(data));
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 bg-base-200 overflow-hidden">
      {/* Subtle ambient background glows */}
      <div className="pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />

      <div className="relative w-full max-w-md rounded-2xl bg-base-100/90 backdrop-blur-md border border-base-300 shadow-2xl p-8">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="flex items-center gap-2.5 text-3xl font-extrabold tracking-tight">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 border border-primary/30 text-primary font-mono text-lg">
              &lt;/&gt;
            </span>
            <span>
              Code<span className="text-primary">Crux</span>
            </span>
          </div>
          <p className="text-sm text-base-content/60 mt-2">
            Create your account and start solving
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-error/10 border border-error/30 text-error text-sm px-3.5 py-2.5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* First Name Field */}
          <div className="form-control">
            <label className="label pb-1.5">
              <span className="label-text text-sm font-medium text-base-content/85">First Name</span>
            </label>
            <input
              type="text"
              placeholder="John"
              className={`input input-bordered w-full bg-base-200/70 focus:outline-none focus:border-primary transition-colors ${errors.firstName ? 'border-error focus:border-error' : 'border-base-300'}`}
              {...register('firstName')}
            />
            {errors.firstName && (
              <span className="text-error text-xs mt-1.5">{errors.firstName.message}</span>
            )}
          </div>

          {/* Email Field */}
          <div className="form-control">
            <label className="label pb-1.5">
              <span className="label-text text-sm font-medium text-base-content/85">Email</span>
            </label>
            <input
              type="email"
              placeholder="john@example.com"
              className={`input input-bordered w-full bg-base-200/70 focus:outline-none focus:border-primary transition-colors ${errors.emailId ? 'border-error focus:border-error' : 'border-base-300'}`}
              {...register('emailId')}
            />
            {errors.emailId && (
              <span className="text-error text-xs mt-1.5">{errors.emailId.message}</span>
            )}
          </div>

          {/* Password Field with Toggle */}
          <div className="form-control">
            <label className="label pb-1.5">
              <span className="label-text text-sm font-medium text-base-content/85">Password</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className={`input input-bordered w-full pr-10 bg-base-200/70 focus:outline-none focus:border-primary transition-colors ${errors.password ? 'border-error focus:border-error' : 'border-base-300'}`}
                {...register('password')}
              />
              <button
                type="button"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-base-content/45 hover:text-primary transition-colors"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            {errors.password && (
              <span className="text-error text-xs mt-1.5">{errors.password.message}</span>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="btn btn-primary w-full font-semibold tracking-wide"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="loading loading-spinner loading-sm"></span>
                  Signing Up...
                </>
              ) : 'Sign Up'}
            </button>
          </div>
        </form>

        <div className="divider my-6 text-xs text-base-content/35">OR</div>

        {/* Login Redirect */}
        <div className="text-center">
          <span className="text-sm text-base-content/65">
            Already have an account?{' '}
            <NavLink to="/login" className="text-primary hover:underline font-medium">
              Login
            </NavLink>
          </span>
        </div>
      </div>
    </div>
  );
}

export default Signup;
