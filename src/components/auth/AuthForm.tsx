'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User, Github, ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        toast.success('Welcome back!');
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              username,
            }
          }
        });
        if (error) throw error;
        toast.success('Registration successful! Please check your email.');
      }
      router.push('/rooms');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      }
    });
    if (error) toast.error(error.message);
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="glass-card p-8 shadow-2xl">
        <div className="text-center mb-10">
          <h2 className="font-display text-4xl font-bold mb-4 tracking-tighter">
            {isLogin ? 'BACK TO THE' : 'JOIN THE'}{' '}
            <span className="text-orange-500">ARENA</span>
          </h2>
          <p className="text-white/50">
            {isLogin ? 'Enter your credentials to manage your squads' : 'Create your account to start building your dream team'}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-5">
          {!isLogin && (
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 w-5 h-5" />
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-field pl-12"
                required
              />
            </div>
          )}
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 w-5 h-5" />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field pl-12"
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 w-5 h-5" />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field pl-12"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2 mt-4"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                {isLogin ? 'Login to Arena' : 'Register Now'}
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        <div className="relative my-10">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/10"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[#0a0a0f] px-4 text-white/30 font-display">Or continue with</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <button
            onClick={handleGoogleLogin}
            className="btn-secondary flex items-center justify-center gap-3 py-3"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M12.48 10.92v3.28h7.84c-.24 1.84-.9 3.34-2.12 4.41-1.3 1.15-3.04 1.81-5.72 1.81-4.77 0-8.59-3.41-8.59-8.14s3.82-8.14 8.59-8.14c2.58 0 4.5 1.01 5.92 2.37l2.12-2.12C18.15 2.11 15.61 1 12.48 1c-6.12 0-11.16 4.91-11.16 11s5.04 11 11.16 11c3.42 0 5.62-1.12 7.37-2.92 1.84-1.84 2.42-4.41 2.42-6.6 0-.52-.04-1.04-.12-1.56h-9.68z"
              />
            </svg>
            Google
          </button>
        </div>

        <button
          onClick={() => setIsLogin(!isLogin)}
          className="w-full mt-10 text-center text-white/50 hover:text-orange-500 transition-colors text-sm font-medium"
        >
          {isLogin ? "Don't have an account? Create one" : "Already a member? Sign in here"}
        </button>
      </div>
    </div>
  );
}
