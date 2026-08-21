import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/hooks/useToast';

interface LoginFormProps {
  onSubmit: (username: string, password: string) => Promise<void>;
  isLoading: boolean;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSubmit, isLoading }) => {
  const [username, setUsername] = useState('emilys');
  const [password, setPassword] = useState('emilyspass');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { error: showError } = useToast();

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!username.trim()) {
      newErrors.username = 'Username is required';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      await onSubmit(username, password);
    } catch (err) {
      showError(
        'Login Failed',
        'Invalid username or password. Try emilys / emilyspass'
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        placeholder="Enter your username"
        value={username}
        onChange={(e) => {
          setUsername(e.target.value);
          if (errors.username) setErrors({ ...errors, username: '' });
        }}
        error={errors.username}
        icon={<Mail size={18} />}
        autoComplete="username"
      />

      <div className="space-y-1">
        <Input
          type={showPassword ? 'text' : 'password'}
          placeholder="Enter your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors({ ...errors, password: '' });
          }}
          error={errors.password}
          icon={<Lock size={18} />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="focus:outline-none hover:text-gray-600 transition-colors"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          }
          autoComplete="current-password"
        />
        <div className="flex justify-end pt-1">
          <a href="#" className="text-xs text-gray-500 hover:text-[#7c3aed] transition-colors dark:text-gray-400">
            Forgot your password?
          </a>
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className={`
            w-full py-2.5 px-4 rounded-lg text-white font-medium transition-all
            ${isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-gray-800 dark:hover:bg-gray-100'}
            bg-gray-900 dark:bg-white dark:text-gray-900
          `}
        >
          {isLoading ? 'Signing in...' : 'Sign in'}
        </button>
      </div>

      <div className="relative py-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="px-2 bg-white dark:bg-gray-800 text-gray-500">
            Or sign in with
          </span>
        </div>
      </div>
      
      <div className="text-center pt-2">
        <p className="text-xs text-gray-400">
          Demo: <span className="text-[#7c3aed] font-mono">emilys</span> / <span className="text-[#7c3aed] font-mono">emilyspass</span>
        </p>
      </div>
    </form>
  );
};