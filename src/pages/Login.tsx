import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { LoginForm } from '@/components/auth/LoginForm';

export const Login: React.FC = () => {
  const { login, isLoading } = useAuth();

  const handleLogin = async (username: string, password: string) => {
    await login(username, password);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 flex flex-col items-center justify-center relative overflow-hidden">
      
      {/* Container */}
      <div className="relative z-10 w-full max-w-md px-4 sm:px-0">
        <div className="text-center mb-8 flex justify-center">
          <img src="/logo.png" alt="SprintDesk" className="h-12 w-auto" />
        </div>
        
        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-white/5 rounded-2xl shadow-sm overflow-hidden p-8 sm:p-10">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white font-heading">
              Welcome Back
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
              Sign in to your account
            </p>
          </div>

          <LoginForm onSubmit={handleLogin} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
};