import React, { useState } from 'react';
import { User } from '../types';

interface WelcomeScreenProps {
  onLoginSuccess: (user: User) => void;
}

const inputClasses = "w-full px-4 py-3 rounded-xl border-2 border-slate-300 bg-white/40 backdrop-blur-sm text-slate-800 placeholder-slate-500 focus:outline-none focus:ring-4 focus:ring-pink-400/50 focus:border-pink-500 transition-all";
const selectClasses = "px-3 py-3 rounded-xl border-2 border-slate-300 bg-white/40 backdrop-blur-sm text-slate-800 focus:outline-none focus:ring-4 focus:ring-pink-400/50 focus:border-pink-500 transition-all";

const GoogleIcon = () => (
    <svg className="w-6 h-6" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path><path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path><path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C42.022,35.28,44,30.038,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path>
    </svg>
);
const EmailIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>;
const PhoneIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24c1.12.37 2.33.57 3.57.57c.55 0 1 .45 1 1V20c0 .55-.45 1-1 1c-9.39 0-17-7.61-17-17c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1c0 1.25.2 2.45.57 3.57c.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>;
const BackArrowIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg>;

const COUNTRIES = [
    { code: 'US', name: 'United States', dial_code: '+1', flag: '🇺🇸' },
    { code: 'GB', name: 'United Kingdom', dial_code: '+44', flag: '🇬🇧' },
    { code: 'IN', name: 'India', dial_code: '+91', flag: '🇮🇳' },
    { code: 'DE', name: 'Germany', dial_code: '+49', flag: '🇩🇪' },
    { code: 'FR', name: 'France', dial_code: '+33', flag: '🇫🇷' },
    { code: 'JP', name: 'Japan', dial_code: '+81', flag: '🇯🇵' },
    { code: 'BR', name: 'Brazil', dial_code: '+55', flag: '🇧🇷' },
    { code: 'CN', name: 'China', dial_code: '+86', flag: '🇨🇳' },
];

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onLoginSuccess }) => {
  const [loginMethod, setLoginMethod] = useState<'google' | 'email' | 'phone' | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [otp, setOtp] = useState('');
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleLogin = (user: User) => {
    setTimeout(() => onLoginSuccess(user), 300);
  };

  const handleGoogleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) setIsModalOpen(true);
  };

  const handleGoogleAccountSelect = () => {
    const formattedName = name.trim();
    handleLogin({
      name: formattedName,
      email: `${formattedName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
      picture: `https://ui-avatars.com/api/?name=${encodeURIComponent(formattedName)}&background=random&color=fff&size=128`,
      unlockedAchievements: [],
    });
    setIsModalOpen(false);
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim() && password.trim()) {
      const emailName = email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      handleLogin({
        name: emailName,
        email: email,
        picture: `https://ui-avatars.com/api/?name=${encodeURIComponent(emailName)}&background=random&color=fff&size=128`,
        unlockedAchievements: [],
      });
    }
  };

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.trim()) setShowOtpInput(true);
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim().length >= 4) {
      const fullPhoneNumber = `${country.dial_code}${phone}`;
      handleLogin({
        name: fullPhoneNumber,
        email: `${fullPhoneNumber.replace('+', '')}@example.com`,
        picture: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullPhoneNumber)}&background=random&color=fff&size=128`,
        unlockedAchievements: [],
      });
    }
  };

  const resetState = () => {
    setLoginMethod(null);
    setShowOtpInput(false);
    setName(''); setEmail(''); setPassword(''); setPhone(''); setOtp('');
  };

  const renderInitialView = () => (
    <>
      <h1 className="text-3xl sm:text-4xl font-black text-slate-800 mb-2 text-center">Welcome to Quizmaster Quest!</h1>
      <p className="text-md sm:text-lg text-slate-600 mb-8 text-center">Choose a method to sign in</p>
      <div className="space-y-4">
        <button onClick={() => setLoginMethod('google')} className="w-full inline-flex justify-center items-center gap-4 px-6 py-3 bg-orange-400 text-white font-bold rounded-xl shadow-lg hover:bg-orange-500 transform hover:-translate-y-1 transition-all duration-300">
          <GoogleIcon /><span>Sign in with Google</span>
        </button>
        <button onClick={() => setLoginMethod('email')} className="w-full inline-flex justify-center items-center gap-4 px-6 py-3 bg-white/50 text-slate-800 font-bold rounded-xl shadow-lg hover:bg-white/70 transform hover:-translate-y-1 transition-all duration-300">
          <EmailIcon /><span>Sign in with Email</span>
        </button>
        <button onClick={() => setLoginMethod('phone')} className="w-full inline-flex justify-center items-center gap-4 px-6 py-3 bg-white/50 text-slate-800 font-bold rounded-xl shadow-lg hover:bg-white/70 transform hover:-translate-y-1 transition-all duration-300">
          <PhoneIcon /><span>Sign in with Phone</span>
        </button>
      </div>
    </>
  );

  const renderGoogleView = () => (
    <div className="animate-fade-in">
      <button onClick={resetState} className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800 transition-colors mb-4"><BackArrowIcon /> Back</button>
      <h1 className="text-2xl font-bold text-slate-800 mb-2">Sign in with Google</h1>
      <p className="text-md text-slate-600 mb-6">Enter your name to continue</p>
      <form onSubmit={handleGoogleSubmit}>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your full name" required className={inputClasses}/>
        <button type="submit" disabled={!name.trim()} className="w-full mt-4 inline-flex justify-center items-center gap-4 px-6 py-3 bg-orange-400 text-white font-bold rounded-xl shadow-lg hover:bg-orange-500 disabled:bg-gray-400 disabled:cursor-not-allowed">
          <GoogleIcon /><span>Continue</span>
        </button>
      </form>
    </div>
  );
  
  const renderEmailView = () => (
    <div className="animate-fade-in">
        <button onClick={resetState} className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800 transition-colors mb-4"><BackArrowIcon /> Back</button>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Sign in with Email</h1>
        <p className="text-md text-slate-600 mb-6">Enter your credentials below</p>
        <form onSubmit={handleEmailSubmit} className="space-y-4">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email Address" required className={inputClasses}/>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required className={inputClasses}/>
            <button type="submit" disabled={!email.trim() || !password.trim()} className="w-full px-6 py-3 bg-orange-400 text-white font-bold rounded-xl text-lg shadow-lg hover:bg-orange-500 disabled:bg-gray-400 transform hover:-translate-y-1 transition-all">Sign In</button>
        </form>
    </div>
  );

  const renderPhoneView = () => (
    <div className="animate-fade-in">
        <button onClick={resetState} className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800 transition-colors mb-4"><BackArrowIcon /> Back</button>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Sign in with Phone</h1>
        <p className="text-md text-slate-600 mb-6">We'll send you a confirmation code</p>
        <form onSubmit={handlePhoneSubmit}>
            <div className="flex gap-2">
                <select value={country.code} onChange={e => setCountry(COUNTRIES.find(c => c.code === e.target.value) || COUNTRIES[0])} className={selectClasses}>
                    {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.dial_code}</option>)}
                </select>
                <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="Phone number" required className={inputClasses}/>
            </div>
            <button type="submit" disabled={!phone.trim()} className="w-full mt-4 px-6 py-3 bg-orange-400 text-white font-bold rounded-xl text-lg shadow-lg hover:bg-orange-500 disabled:bg-gray-400 transform hover:-translate-y-1 transition-all">Send Code</button>
        </form>
    </div>
  );
  
  const renderOtpView = () => (
    <div className="animate-fade-in">
        <button onClick={() => setShowOtpInput(false)} className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800 transition-colors mb-4"><BackArrowIcon /> Back</button>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Enter Code</h1>
        <p className="text-md text-slate-600 mb-6">Enter the 4-digit code sent to {country.dial_code}{phone}</p>
        <form onSubmit={handleOtpSubmit}>
            <input type="text" value={otp} onChange={e => setOtp(e.target.value)} placeholder="••••" required maxLength={4} className={`${inputClasses} text-center text-2xl tracking-[1em]`}/>
            <button type="submit" disabled={otp.length < 4} className="w-full mt-4 px-6 py-3 bg-orange-400 text-white font-bold rounded-xl text-lg shadow-lg hover:bg-orange-500 disabled:bg-gray-400 transform hover:-translate-y-1 transition-all">Verify & Sign In</button>
        </form>
    </div>
  );

  const renderContent = () => {
      if (loginMethod === 'google') return renderGoogleView();
      if (loginMethod === 'email') return renderEmailView();
      if (loginMethod === 'phone') return showOtpInput ? renderOtpView() : renderPhoneView();
      return renderInitialView();
  };

  const formattedName = name.trim();
  const derivedEmail = formattedName ? `${formattedName.toLowerCase().replace(/\s+/g, '.')}@example.com` : '';
  const picture = formattedName ? `https://ui-avatars.com/api/?name=${encodeURIComponent(formattedName)}&background=random&color=fff&size=128` : '';

  return (
    <>
      <div className="min-h-screen flex items-center justify-center p-2 sm:p-4">
        <div className="bg-white/60 backdrop-blur-md p-4 sm:p-8 rounded-2xl shadow-2xl border border-white/30 max-w-md w-full">
          {renderContent()}
        </div>
      </div>
      
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 animate-fade-in" onClick={() => setIsModalOpen(false)}>
          <div className="bg-white rounded-lg shadow-2xl p-4 sm:p-6 m-4 max-w-sm w-full text-gray-800" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-center mb-4"><GoogleIcon /></div>
            <h2 className="text-xl sm:text-2xl font-semibold text-center mb-2">Choose an account</h2>
            <p className="text-gray-600 text-center mb-6 text-sm sm:text-base">to continue to Quizmaster Quest</p>
            <div className="flex items-center gap-4 p-4 rounded-lg hover:bg-gray-100 cursor-pointer border border-gray-300" onClick={handleGoogleAccountSelect} role="button" tabIndex={0} onKeyPress={(e) => e.key === 'Enter' && handleGoogleAccountSelect()}>
              <img src={picture} alt={formattedName} className="w-10 h-10 sm:w-12 sm:h-12 rounded-full" />
              <div>
                <p className="font-bold text-base sm:text-lg">{formattedName}</p>
                <p className="text-gray-600 text-sm">{derivedEmail}</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 text-center mt-6">To continue, Google will share your name, email, and profile picture with Quizmaster Quest.</p>
          </div>
        </div>
      )}
    </>
  );
};

export default WelcomeScreen;
