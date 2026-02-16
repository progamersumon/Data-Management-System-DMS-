
import React, { useState, useEffect } from 'react';
import { User as UserIcon, Lock, Mail, ChevronRight, ArrowLeft, ShieldCheck, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { User } from '../types';
import { supabase } from '../supabase';

interface AuthViewProps {
  onAuthSuccess: (user: User) => void;
  language: 'English' | 'বাংলা';
}

type AuthMode = 'LOGIN' | 'SIGNUP' | 'FORGOT_PASS_NEW' | 'FORGOT_PASS_EMAIL' | 'FORGOT_PASS_OTP';

const AuthView: React.FC<AuthViewProps> = ({ onAuthSuccess, language }) => {
  const [mode, setMode] = useState<AuthMode>('LOGIN');
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    otp: '',
  });

  const translations = {
    English: {
      welcome: 'Welcome Back!',
      welcomeSub: 'Keep your data organized and your business running smoothly with our advanced management system.',
      loginTitle: 'User Login',
      signupTitle: 'Create Account',
      forgotTitle: 'Reset Password',
      username: 'Email Id',
      password: 'Password',
      email: 'Email Id',
      name: 'Full Name',
      actionLogin: 'Login',
      actionRegister: 'Sign Up',
      forgot: 'Forgot your password?',
      switchRegister: "Don't have an account? Sign up",
      switchLogin: 'Already have an account? Login',
      backToLogin: 'Back to Login',
      signupSuccess: 'Account created successfully!',
      loginError: 'Incorrect Email Id or Password'
    },
    'বাংলা': {
      welcome: 'ফিরে আসায় স্বাগতম!',
      welcomeSub: 'আমাদের উন্নত ম্যানেজমেন্ট সিস্টেমের মাধ্যমে আপনার ডেটা সংগঠিত রাখুন এবং ব্যবসা পরিচালনা করুন নির্বিঘ্নে।',
      loginTitle: 'ইউজার লগইন',
      signupTitle: 'অ্যাকাউন্ট তৈরি করুন',
      forgotTitle: 'পাসওয়ার্ড রিসেট',
      username: 'イমেইল আইডি',
      password: 'পাসওয়ার্ড',
      email: 'ইমেইল আইডি',
      name: 'পুরো নাম',
      actionLogin: 'লগইন',
      actionRegister: 'সাইন আপ',
      forgot: 'পাসওয়ার্ড ভুলে গেছেন?',
      switchRegister: 'অ্যাকাউন্ট নেই? সাইন আপ করুন',
      switchLogin: 'ইতিমধ্যে অ্যাকাউন্ট আছে? লগইন করুন',
      backToLogin: 'লগইনে ফিরে যান',
      signupSuccess: 'একাউন্ট ক্রিয়েট সাকসেসফুলি',
      loginError: 'ইমেইল আইডি অথবা পাসওয়ার্ড সঠিক নয়'
    }
  };

  const t = translations[language];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      if (mode === 'LOGIN') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });

        if (error) throw error;
        
        // App.tsx handles onAuthStateChange, so we don't necessarily need to call onAuthSuccess here
        // but it helps provide a faster UI transition.
        if (data.user) {
          const profileImageUrl = data.user.user_metadata.image_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.user.email}`;
          onAuthSuccess({
            name: data.user.user_metadata.name || 'User',
            email: data.user.email!,
            role: data.user.user_metadata.role || 'Member',
            imageUrl: profileImageUrl
          });
        }
      } else if (mode === 'SIGNUP') {
        const profileImageUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.email}`;
        
        const { data, error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              name: formData.name,
              role: 'Member',
              image_url: profileImageUrl
            }
          }
        });

        if (error) throw error;

        // If signup is successful, create a profile entry
        if (data.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            name: formData.name,
            role: 'Member',
            image_url: profileImageUrl,
            updated_at: new Date().toISOString()
          });
          
          setShowSuccessToast(true);
          setTimeout(() => setMode('LOGIN'), 2000);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || t.loginError);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col lg:flex-row bg-white font-sans overflow-hidden">
      {showSuccessToast && (
        <div className="fixed top-6 right-6 z-[200] animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="bg-emerald-600 text-white px-6 py-4 rounded-[20px] shadow-2xl flex items-center gap-3 border border-white/20">
            <CheckCircle size={24} />
            <span className="text-[11px] font-black uppercase tracking-wider">{t.signupSuccess}</span>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="fixed top-6 right-6 z-[200] animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="bg-rose-600 text-white px-6 py-4 rounded-[20px] shadow-2xl flex items-center gap-3 border border-white/20">
            <AlertCircle size={24} />
            <span className="text-[11px] font-black uppercase tracking-wider">{errorMsg}</span>
          </div>
        </div>
      )}

      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-[#0099FF] via-[#0088EE] to-[#0077CC] relative flex-col items-center justify-center p-20 text-white overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-white/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-white/10 rounded-full blur-[100px]" />
        
        <div className="relative z-10 text-center max-w-md animate-in fade-in slide-in-from-left-8 duration-1000">
          <h1 className="text-6xl font-black mb-6 tracking-tight">{t.welcome}</h1>
          <p className="text-lg font-medium opacity-80 leading-relaxed mb-10">{t.welcomeSub}</p>
          <div className="flex items-center justify-center gap-4">
            <div className="h-1 w-20 bg-white/30 rounded-full" />
            <div className="w-2 h-2 bg-white rounded-full" />
            <div className="h-1 w-20 bg-white/30 rounded-full" />
          </div>
        </div>
      </div>

      <div className="flex-1 h-full flex flex-col items-center justify-center p-8 bg-white relative">
        <div className="w-full max-w-[420px] animate-in fade-in slide-in-from-right-8 duration-700">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="pb-8 text-center animate-in fade-in slide-in-from-top-2 duration-500 relative">
              <h2 className="text-5xl font-black text-[#0099FF] mb-3 tracking-tight">
                {mode === 'LOGIN' ? t.loginTitle : t.signupTitle}
              </h2>
              <div className="w-20 h-1.5 bg-[#0099FF] rounded-full mx-auto" />
            </div>

            {mode === 'SIGNUP' && (
              <div className="relative group">
                <label className="absolute -top-3 left-6 bg-white px-2 text-[12px] font-black text-[#0099FF] uppercase tracking-wider z-10">{t.name}</label>
                <div className="relative flex items-center border-2 border-[#0099FF]/40 rounded-[20px] bg-white px-6 h-[48px] focus-within:border-[#0099FF] transition-all">
                  <UserIcon size={18} className="text-[#0099FF] mr-4 opacity-80" />
                  <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="Full Name" className="w-full bg-transparent text-[14px] font-bold text-slate-700 outline-none" />
                </div>
              </div>
            )}

            <div className="relative group">
              <label className="absolute -top-3 left-6 bg-white px-2 text-[12px] font-black text-[#0099FF] uppercase tracking-wider z-10">{t.email}</label>
              <div className="relative flex items-center border-2 border-[#0099FF]/40 rounded-[20px] bg-white px-6 h-[48px] focus-within:border-[#0099FF] transition-all">
                <Mail size={18} className="text-[#0099FF] mr-4 opacity-80" />
                <input type="email" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} placeholder="user@example.com" className="w-full bg-transparent text-[14px] font-bold text-slate-700 outline-none" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="relative group">
                <label className="absolute -top-3 left-6 bg-white px-2 text-[12px] font-black text-[#0099FF] uppercase tracking-wider z-10">{t.password}</label>
                <div className="relative flex items-center border-2 border-[#0099FF]/40 rounded-[20px] bg-white px-6 h-[48px] focus-within:border-[#0099FF] transition-all">
                  <Lock size={18} className="text-[#0099FF] mr-4 opacity-80" />
                  <input type="password" required value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} placeholder="••••••••" className="w-full bg-transparent text-[14px] font-bold text-slate-700 outline-none" />
                </div>
              </div>
              {mode === 'LOGIN' && (
                <div className="flex justify-end pr-2">
                  <button type="button" className="text-[11px] italic font-medium text-slate-400 hover:text-[#0099FF] transition-colors">{t.forgot}</button>
                </div>
              )}
            </div>

            <button disabled={isLoading} type="submit" className="w-full h-11 bg-[#0099FF] hover:bg-[#0088EE] text-white rounded-xl font-black text-base shadow-xl shadow-[#0099FF]/20 transition-all active:scale-[0.98] mt-2 flex items-center justify-center gap-2 group">
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : (mode === 'LOGIN' ? t.actionLogin : t.actionRegister)}
              {!isLoading && <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button onClick={() => setMode(mode === 'LOGIN' ? 'SIGNUP' : 'LOGIN')} className="text-[13px] font-bold text-slate-500 hover:text-[#0099FF] transition-colors flex items-center justify-center gap-2 mx-auto">
              {mode === 'LOGIN' ? t.switchRegister : t.switchLogin}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthView;
