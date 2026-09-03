import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { User, Volume2, Monitor, Shield, Zap, LogOut, ChevronRight, Check, Loader2 } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';

const Settings = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const mode = searchParams.get('mode');

  const [activeTab, setActiveTab] = useState('profile');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Auth State
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Settings State
  const [toggles, setToggles] = useState({
    lossless: true,
    hyperspace: true,
    explicit: false,
    privateSession: false,
    dataCollection: true,
    hardwareAccel: true,
    localCast: false
  });
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleAuth = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(error.message.replace('Firebase: ', ''));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSave = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleToggle = (key) => {
    setToggles(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (loading) {
    return <div className="h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 text-space-glow animate-spin" /></div>;
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-4 md:px-8 pt-20 pb-4 h-screen flex flex-col overflow-hidden">
      
      <div className="mb-6 shrink-0 pt-4">
        <h1 className="text-3xl font-bold text-white tracking-tight mb-1">Settings</h1>
        <p className="text-sm text-white/40">Manage your Orbitone preferences and profile</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 flex-1 min-h-0">
        
        {/* Settings Navigation Sidebar */}
        <div className="col-span-1 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-y-auto pb-2 scrollbar-hide">
          <SettingsTab icon={<User className="w-4 h-4 shrink-0" />} label="Account Profile" active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} />
          <SettingsTab icon={<Volume2 className="w-4 h-4 shrink-0" />} label="Audio & Playback" active={activeTab === 'audio'} onClick={() => setActiveTab('audio')} />
          <SettingsTab icon={<Monitor className="w-4 h-4 shrink-0" />} label="Appearance" active={activeTab === 'appearance'} onClick={() => setActiveTab('appearance')} />
          <SettingsTab icon={<Shield className="w-4 h-4 shrink-0" />} label="Privacy & Security" active={activeTab === 'privacy'} onClick={() => setActiveTab('privacy')} />
          <SettingsTab icon={<Zap className="w-4 h-4 shrink-0" />} label="Advanced" active={activeTab === 'advanced'} onClick={() => setActiveTab('advanced')} />
        </div>

        {/* Settings Content Area */}
        <div className="col-span-1 md:col-span-3 overflow-y-auto pr-2 pb-20 scrollbar-hide flex flex-col gap-6">
          
          {activeTab === 'profile' && (
            <>
              {!user ? (
                // Authentication Form
                <section className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4">
                  <h2 className="text-xl font-semibold text-white mb-2">Welcome to Orbitone</h2>
                  <p className="text-sm text-white/40 mb-6">Sign in with Google to save your playlists, preferences, and listening history across devices.</p>
                  
                  <div className="space-y-4 max-w-sm">
                    {authError && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs">{authError}</div>}
                    
                    <button 
                      onClick={handleGoogleAuth}
                      disabled={authLoading}
                      className="w-full bg-white text-black py-3 rounded-xl text-sm font-bold hover:scale-[1.02] transition-all disabled:opacity-50 flex justify-center items-center gap-3 shadow-[0_0_30px_rgba(255,255,255,0.2)]"
                    >
                      {authLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                        <>
                          <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                          </svg>
                          Continue with Google
                        </>
                      )}
                    </button>
                  </div>
                </section>
              ) : (
                // Logged In Profile
                <>
                  <section className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4">
                    <h2 className="text-xl font-semibold text-white mb-6">Profile Settings</h2>
                    
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-8">
                      <div className="w-20 h-20 shrink-0 rounded-full overflow-hidden border-2 border-space-glow/50 shadow-[0_0_20px_rgba(0,240,255,0.2)] bg-black flex items-center justify-center">
                        <User className="w-8 h-8 text-white/50" />
                      </div>
                      <div>
                        <p className="text-lg font-medium text-white">{user.email}</p>
                        <p className="text-xs text-space-glow mt-1 flex items-center gap-1"><Check className="w-3 h-3" /> Account Verified</p>
                      </div>
                    </div>

                    <div className="mt-8 flex justify-end">
                      <button 
                        onClick={handleSave}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${isSaved ? 'bg-green-500 text-white' : 'bg-space-glow text-black hover:bg-white hover:shadow-[0_0_20px_rgba(255,255,255,0.4)]'}`}
                      >
                        {isSaved ? <><Check className="w-4 h-4" /> Saved</> : 'Save Preferences'}
                      </button>
                    </div>
                  </section>
                  
                  {/* Danger Zone */}
                  <section className="bg-red-500/5 border border-red-500/20 rounded-3xl p-6 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-base font-semibold text-red-400 mb-1">Sign Out</h3>
                        <p className="text-xs text-white/40">Log out of your current session on this device.</p>
                      </div>
                      <button onClick={handleSignOut} className="flex items-center justify-center gap-2 bg-red-500/20 hover:bg-red-500/40 text-red-400 px-5 py-2 rounded-full text-sm font-medium transition-colors shrink-0">
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </section>
                </>
              )}
            </>
          )}

          {activeTab === 'audio' && (
            <section className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4">
              <h2 className="text-xl font-semibold text-white mb-6">Audio Experience</h2>
              <div className="space-y-6">
                <ToggleRow title="Lossless Audio Quality" desc="Stream tracks in ultra-high uncompressed format." checked={toggles.lossless} onClick={() => handleToggle('lossless')} />
                <div className="w-full h-[1px] bg-white/5" />
                <ToggleRow title="Explicit Content" desc="Allow explicit content in radio and auto-play." checked={toggles.explicit} onClick={() => handleToggle('explicit')} />
              </div>
            </section>
          )}

          {activeTab === 'appearance' && (
            <section className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4">
              <h2 className="text-xl font-semibold text-white mb-6">Appearance</h2>
              <div className="space-y-6">
                <ToggleRow title="Hyperspace Background" desc="Enable 3D reactive starfield animations." checked={toggles.hyperspace} onClick={() => handleToggle('hyperspace')} />
              </div>
            </section>
          )}

          {activeTab === 'privacy' && (
            <section className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4">
              <h2 className="text-xl font-semibold text-white mb-6">Privacy & Security</h2>
              <div className="space-y-6">
                <ToggleRow title="Private Session" desc="Temporarily hide your listening activity from followers." checked={toggles.privateSession} onClick={() => handleToggle('privateSession')} />
                <div className="w-full h-[1px] bg-white/5" />
                <ToggleRow title="Data Collection" desc="Share anonymous usage data to help improve Orbitone." checked={toggles.dataCollection} onClick={() => handleToggle('dataCollection')} />
                <div className="w-full h-[1px] bg-white/5" />
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-white mb-0.5">Download Your Data</h3>
                    <p className="text-xs text-white/40">Request a copy of your personal data and listening history.</p>
                  </div>
                  <button className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-full text-xs font-bold transition-colors">Request</button>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'advanced' && (
            <section className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4">
              <h2 className="text-xl font-semibold text-white mb-6">Advanced Settings</h2>
              <div className="space-y-6">
                <ToggleRow title="Hardware Acceleration" desc="Use GPU to render 3D visuals for better performance." checked={toggles.hardwareAccel} onClick={() => handleToggle('hardwareAccel')} />
                <div className="w-full h-[1px] bg-white/5" />
                <ToggleRow title="Local Network Casting" desc="Allow Orbitone to discover cast devices on your network." checked={toggles.localCast} onClick={() => handleToggle('localCast')} />
                <div className="w-full h-[1px] bg-white/5" />
                <div className="flex flex-col gap-4 mt-8">
                  <div className="flex items-center justify-between p-4 bg-black/40 border border-white/5 rounded-2xl">
                    <div>
                      <h3 className="text-sm font-medium text-white mb-0.5">Audio Cache</h3>
                      <p className="text-xs text-white/40">1.24 GB used on this device.</p>
                    </div>
                    <button className="border border-white/20 hover:border-space-glow text-white hover:text-space-glow px-4 py-2 rounded-full text-xs font-bold transition-colors">Clear Cache</button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-space-glow/10 border border-space-glow/30 rounded-2xl">
                    <div>
                      <h3 className="text-sm font-bold text-space-glow mb-0.5">Admin Management Console</h3>
                      <p className="text-xs text-white/60">Manage track database, uploads, and system settings.</p>
                    </div>
                    <button onClick={() => window.location.href = '/admin'} className="bg-space-glow text-black hover:bg-white px-5 py-2 rounded-full text-xs font-bold transition-all shadow-[0_0_15px_rgba(0,240,255,0.4)]">Open Admin (/admin)</button>
                  </div>
                </div>
              </div>
            </section>
          )}

        </div>
      </div>
    </div>
  );
};

const SettingsTab = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all whitespace-nowrap shrink-0 md:shrink ${active ? 'bg-white/10 text-white shadow-lg border border-white/10' : 'text-white/50 hover:bg-white/5 hover:text-white border border-transparent'}`}
  >
    <div className="flex items-center gap-3">
      {icon}
      <span className="font-medium text-sm">{label}</span>
    </div>
    <ChevronRight className={`w-4 h-4 transition-colors hidden md:block ${active ? 'text-white/40' : 'text-transparent'}`} />
  </button>
);

const ToggleRow = ({ title, desc, checked, onClick }) => (
  <div className="flex items-center justify-between gap-4 cursor-pointer group" onClick={onClick}>
    <div className="flex-1 pr-4">
      <h3 className="text-sm font-medium text-white mb-0.5 group-hover:text-space-glow transition-colors">{title}</h3>
      <p className="text-xs text-white/40">{desc}</p>
    </div>
    <button className={`relative w-10 h-5 rounded-full transition-colors shrink-0 ${checked ? 'bg-space-glow' : 'bg-white/10'}`}>
      <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-transform ${checked ? 'left-6 shadow-[0_0_10px_rgba(255,255,255,0.8)]' : 'left-1'}`} />
    </button>
  </div>
);

export default Settings;
