import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Mail,
  Moon,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Store,
  Sun,
} from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import { UserRole } from '../../types/metshake';
import { authAdapter } from '../../services/adapters';
import { METSHAKE_LOGO_SRC } from '../common/BrandAssets';
import { MASTER_ADMIN_EMAIL } from '../../utils/marketplaceLogic';

export function OnboardingAuth() {
  const { completeDemoSignIn, isDarkMode, toggleDarkMode } = useMetShake();

  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [authMethod, setAuthMethod] = useState<'email' | 'phone'>('email');
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'reset'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleGoogleContinue = async () => {
    if (!selectedRole) return;
    setBusy(true);
    setFeedback(null);
    const res = await authAdapter.signInDemo({
      provider: 'google',
      role: selectedRole,
      fullName:
        selectedRole === 'buyer' ? 'Hamza Tariq' : 'Zainab Mobile Hub',
      email:
        selectedRole === 'buyer'
          ? 'hamza.tariq@metshake.pk'
          : 'sales@zainabtech.pk',
    });
    setBusy(false);
    if (res.success && res.userPayload) {
      completeDemoSignIn({
        role: selectedRole,
        fullName: res.userPayload.fullName,
        email: res.userPayload.email,
      });
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    setFeedback(null);

    if (authMode === 'reset') {
      setBusy(true);
      const res = await authAdapter.sendPasswordReset(email);
      setBusy(false);
      setFeedback(res.message);
      return;
    }

    if (authMethod === 'email' && !email.includes('@')) {
      setFeedback('Please enter a valid email address.');
      return;
    }
    if (authMethod === 'phone' && phone.trim().length < 7) {
      setFeedback('Please enter a valid phone number.');
      return;
    }

    setBusy(true);
    const res = await authAdapter.signInDemo({
      provider: authMethod,
      role: selectedRole,
      fullName: fullName.trim() || undefined,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
    });
    setBusy(false);
    if (res.success && res.userPayload) {
      completeDemoSignIn({
        role: selectedRole,
        fullName: res.userPayload.fullName,
        email: res.userPayload.email,
        phone: res.userPayload.phone,
      });
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F2F8F5] dark:bg-[#091C12] text-[#064E3B] dark:text-white flex flex-col">
      {/* Top minimal utility header */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center">
          <img
            src={METSHAKE_LOGO_SRC}
            alt="MetShake"
            className="h-10 w-auto object-contain bg-transparent"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              completeDemoSignIn({
                role: 'buyer',
                fullName: 'MetShake Master Admin',
                email: MASTER_ADMIN_EMAIL,
                isAdminDemo: true,
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-semibold hover:border-[#0D9D4B] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4 text-[#0D9D4B] dark:text-[#34D399]" />
            <span>Master Admin</span>
          </button>

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label="Toggle color theme"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] text-sm font-medium hover:border-[#0D9D4B] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isDarkMode ? (
              <>
                <Sun className="w-4 h-4 text-[#34D399]" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#064E3B]" />
                <span>Dark Mode</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main full-screen role selection & authentication */}
      <main className="flex-1 flex items-center justify-center px-4 py-6">
        <div className="w-full max-w-4xl">
          <div className="text-center mb-8">
            <img
              src={METSHAKE_LOGO_SRC}
              alt="MetShake Logo"
              className="mx-auto h-24 w-auto object-contain bg-transparent mb-4"
            />
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#064E3B] dark:text-white text-balance">
              Meet Socially. Shake Hands on Real Deals.
            </h1>
            <p className="mt-2.5 text-base text-[#064E3B]/75 dark:text-white/85 max-w-2xl mx-auto">
              Choose how you want to start on MetShake. You can switch between Buyer Mode and Seller Mode anytime in one click.
            </p>
          </div>

          {/* Two Prominent Interactive Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <button
              type="button"
              onClick={() => {
                setSelectedRole('buyer');
                setFeedback(null);
              }}
              className={`group text-left rounded-2xl p-6 transition-all border-2 cursor-pointer ${
                selectedRole === 'buyer'
                  ? 'bg-white dark:bg-[#102A1D] border-[#0D9D4B] dark:border-[#10B981] shadow-lg'
                  : 'bg-white dark:bg-[#102A1D] border-[#D1E7DD] dark:border-[#1E4631] hover:border-[#0D9D4B]/60'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#0D9D4B]/10 dark:bg-[#10B981]/15 flex items-center justify-center text-[#0D9D4B] dark:text-[#34D399]">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                {selectedRole === 'buyer' && (
                  <CheckCircle2 className="w-6 h-6 text-[#0D9D4B] dark:text-[#34D399]" />
                )}
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-[#064E3B] dark:text-white">
                I&apos;m a Buyer
              </h2>
              <p className="mt-1.5 text-sm text-[#064E3B]/75 dark:text-white/85 leading-relaxed">
                Looking to buy products or services. Browse verified seller listings, compare local offers, and post your own buyer requirements.
              </p>
              <div className="mt-4 pt-3 border-t border-[#D1E7DD]/70 dark:border-[#1E4631] flex items-center justify-between text-xs font-semibold text-[#0D9D4B] dark:text-[#34D399]">
                <span>Sees Seller Products, Services & Offers</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedRole('seller');
                setFeedback(null);
              }}
              className={`group text-left rounded-2xl p-6 transition-all border-2 cursor-pointer ${
                selectedRole === 'seller'
                  ? 'bg-white dark:bg-[#102A1D] border-[#0D9D4B] dark:border-[#10B981] shadow-lg'
                  : 'bg-white dark:bg-[#102A1D] border-[#D1E7DD] dark:border-[#1E4631] hover:border-[#0D9D4B]/60'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#064E3B]/10 dark:bg-[#34D399]/15 flex items-center justify-center text-[#064E3B] dark:text-[#34D399]">
                  <Store className="w-6 h-6" />
                </div>
                {selectedRole === 'seller' && (
                  <CheckCircle2 className="w-6 h-6 text-[#0D9D4B] dark:text-[#34D399]" />
                )}
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-[#064E3B] dark:text-white">
                I&apos;m a Seller
              </h2>
              <p className="mt-1.5 text-sm text-[#064E3B]/75 dark:text-white/85 leading-relaxed">
                Looking to sell products or services and respond to buyer requirements. Pitch competitive PKR quotes directly to active local buyers.
              </p>
              <div className="mt-4 pt-3 border-t border-[#D1E7DD]/70 dark:border-[#1E4631] flex items-center justify-between text-xs font-semibold text-[#0D9D4B] dark:text-[#34D399]">
                <span>Sees Active Buyer Requirements & Leads</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>
          </div>

          {/* Authentication Panel revealed once role is selected */}
          {selectedRole && (
            <div className="mt-6 rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#D1E7DD] dark:border-[#1E4631]">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#064E3B] dark:text-white">
                    Continue as {selectedRole === 'buyer' ? 'Buyer' : 'Seller'}
                  </h3>
                  <p className="text-xs text-[#064E3B]/70 dark:text-white/80">
                    Quick onboarding — choose Google, Email, Phone, or Master Admin access.
                  </p>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] self-start">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setFeedback(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      authMode === 'login'
                        ? 'bg-white dark:bg-[#102A1D] text-[#0D9D4B] dark:text-[#34D399] shadow-sm'
                        : 'text-[#064E3B]/70 dark:text-white/80'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setFeedback(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      authMode === 'signup'
                        ? 'bg-white dark:bg-[#102A1D] text-[#0D9D4B] dark:text-[#34D399] shadow-sm'
                        : 'text-[#064E3B]/70 dark:text-white/80'
                    }`}
                  >
                    Create Account
                  </button>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                {/* Left: Google & Quick Demo Entry */}
                <div className="md:col-span-5 space-y-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleGoogleContinue}
                    className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-white dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] hover:border-[#0D9D4B] text-sm font-semibold text-[#064E3B] dark:text-white transition-colors cursor-pointer"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#0D9D4B]/15 text-[#0D9D4B] dark:text-[#34D399] font-bold text-xs flex items-center justify-center">
                      G
                    </span>
                    <span>Continue with Google (Demo)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      completeDemoSignIn({
                        role: selectedRole,
                        fullName:
                          selectedRole === 'buyer'
                            ? 'Hamza Tariq'
                            : 'Zainab Mobile Hub',
                        email:
                          selectedRole === 'buyer'
                            ? 'hamza.tariq@metshake.pk'
                            : 'sales@zainabtech.pk',
                      })
                    }
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#0D9D4B] hover:bg-[#0B8740] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <span>
                      Instant Demo as {selectedRole === 'buyer' ? 'Buyer' : 'Seller'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      completeDemoSignIn({
                        role: selectedRole,
                        fullName: 'MetShake Master Admin',
                        email: MASTER_ADMIN_EMAIL,
                        isAdminDemo: true,
                      })
                    }
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-semibold text-[#064E3B] dark:text-white hover:border-[#0D9D4B] transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#0D9D4B] dark:text-[#34D399] shrink-0" />
                    <span className="truncate">Master Admin ({MASTER_ADMIN_EMAIL})</span>
                  </button>
                </div>

                {/* Right: Email / Phone / Password Reset */}
                <form
                  onSubmit={handleFormSubmit}
                  className="md:col-span-7 space-y-3 md:border-l md:border-[#D1E7DD] dark:md:border-[#1E4631] md:pl-6"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <button
                      type="button"
                      onClick={() => setAuthMethod('email')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        authMethod === 'email'
                          ? 'bg-[#0D9D4B]/15 text-[#0D9D4B] dark:text-[#34D399]'
                          : 'text-[#064E3B]/75 dark:text-white/80'
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Email</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMethod('phone')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        authMethod === 'phone'
                          ? 'bg-[#0D9D4B]/15 text-[#0D9D4B] dark:text-[#34D399]'
                          : 'text-[#064E3B]/75 dark:text-white/80'
                      }`}
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Phone</span>
                    </button>
                  </div>

                  {authMode === 'signup' && (
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full Name or Business Name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm text-[#064E3B] dark:text-white dark:placeholder:text-white/60 focus:outline-none focus:border-[#0D9D4B]"
                    />
                  )}

                  {authMethod === 'email' ? (
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm text-[#064E3B] dark:text-white dark:placeholder:text-white/60 focus:outline-none focus:border-[#0D9D4B]"
                    />
                  ) : (
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+92 300 1234567"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm text-[#064E3B] dark:text-white dark:placeholder:text-white/60 focus:outline-none focus:border-[#0D9D4B]"
                    />
                  )}

                  {authMode !== 'reset' && (
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password (optional in demo)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm text-[#064E3B] dark:text-white dark:placeholder:text-white/60 focus:outline-none focus:border-[#0D9D4B]"
                    />
                  )}

                  {feedback && (
                    <p className="text-xs font-medium text-[#0D9D4B] dark:text-[#34D399]">
                      {feedback}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setAuthMode(authMode === 'reset' ? 'login' : 'reset')
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#064E3B]/75 dark:text-white/80 hover:text-[#0D9D4B] cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>
                        {authMode === 'reset'
                          ? 'Back to Sign In'
                          : 'Forgot password?'}
                      </span>
                    </button>

                    <button
                      type="submit"
                      disabled={busy}
                      className="px-5 py-2.5 rounded-xl bg-[#064E3B] dark:bg-[#10B981] hover:opacity-95 text-white text-sm font-semibold transition-opacity cursor-pointer"
                    >
                      {busy
                        ? 'Processing...'
                        : authMode === 'reset'
                        ? 'Send Reset Link'
                        : authMode === 'signup'
                        ? 'Create Demo Account'
                        : 'Continue'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
