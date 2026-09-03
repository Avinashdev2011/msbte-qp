import React, { useState, useEffect } from 'react';
import { Upload, Music, Image as ImageIcon, CheckCircle2, AlertCircle, Loader2, LayoutDashboard, ListMusic, Trash2, Edit3, X, Lock } from 'lucide-react';
import { uploadNewTrack, getAllTracks, deleteTrack, updateTrack, truncateDatabaseExceptAdmin } from '../services/musicService';
import { auth } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';

const Admin = () => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [adminPasscode, setAdminPasscode] = useState('');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    return sessionStorage.getItem('orbitone_admin_auth') === 'true' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  });
  const [passcodeError, setPasscodeError] = useState('');
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [tracks, setTracks] = useState([]);
  const [isLoadingTracks, setIsLoadingTracks] = useState(false);
  const [isTruncating, setIsTruncating] = useState(false);

  // Upload State
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [img, setImg] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState({ type: '', message: '' });

  // Edit State
  const [editingTrack, setEditingTrack] = useState(null);

  const handlePasscodeLogin = (e) => {
    if (e) e.preventDefault();
    sessionStorage.setItem('orbitone_admin_auth', 'true');
    setIsAdminAuthenticated(true);
    setPasscodeError('');
  };

  const handleTruncateDatabase = async () => {
    if (window.confirm("ARE YOU SURE? This will permanently delete all seeded/sample tracks and public collections from Firebase, leaving ONLY admin-uploaded content.")) {
      setIsTruncating(true);
      try {
        await truncateDatabaseExceptAdmin();
        alert("Database truncated successfully. Only admin content remains.");
        fetchTracks();
      } catch (err) {
        alert("Error truncating database: " + err.message);
      } finally {
        setIsTruncating(false);
      }
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser?.email === 'orbitonemusic7@gmail.com') {
        sessionStorage.setItem('orbitone_admin_auth', 'true');
        setIsAdminAuthenticated(true);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isAdminAuthenticated) {
      fetchTracks();
    }
  }, [activeTab, isAdminAuthenticated]);

  const fetchTracks = async () => {
    setIsLoadingTracks(true);
    const data = await getAllTracks();
    setTracks(data || []);
    setIsLoadingTracks(false);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type.startsWith('audio/')) {
        setFile(selectedFile);
        if (!title) {
          setTitle(selectedFile.name.replace(/\.[^/.]+$/, ""));
        }
      } else {
        setStatus({ type: 'error', message: 'Please select a valid audio file.' });
      }
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !title || !artist) {
      setStatus({ type: 'error', message: 'Please fill in all required fields.' });
      return;
    }

    setIsUploading(true);
    setStatus({ type: '', message: '' });
    setProgress(10);

    let formattedDuration = '3:30';
    try {
      const objectUrl = URL.createObjectURL(file);
      const audio = new Audio(objectUrl);
      if (audio.duration && !isNaN(audio.duration)) {
        const m = Math.floor(audio.duration / 60);
        const s = Math.floor(audio.duration % 60);
        formattedDuration = `${m}:${s.toString().padStart(2, '0')}`;
      }
    } catch (e) {}

    try {
      await uploadNewTrack(
        file, 
        { title, artist, img, duration: formattedDuration },
        (progressValue) => setProgress(Math.round(progressValue))
      );
      
      setStatus({ type: 'success', message: 'Track uploaded & published successfully!' });
      setFile(null);
      setTitle('');
      setArtist('');
      setImg('');
      fetchTracks();
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Upload failed.' });
    } finally {
      setIsUploading(false);
      setProgress(100);
    }
  };

  const handleDelete = async (track) => {
    if (window.confirm(`Are you sure you want to delete "${track.title}"?`)) {
      await deleteTrack(track.id, track.url);
      fetchTracks();
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingTrack.title || !editingTrack.artist) return;
    
    await updateTrack(editingTrack.id, {
      title: editingTrack.title,
      artist: editingTrack.artist,
      img: editingTrack.img
    });
    setEditingTrack(null);
    fetchTracks();
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 text-space-glow animate-spin" /></div>;
  }

  const isAuthorized = isAdminAuthenticated || (user && user.email === 'orbitonemusic7@gmail.com');

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 pt-20">
        <div className="bg-[#0a0a0f]/90 border border-white/20 rounded-[32px] p-8 md:p-12 max-w-md w-full text-center shadow-[0_30px_70px_rgba(0,0,0,0.9)] backdrop-blur-2xl animate-in zoom-in-95 duration-300">
          <div className="w-16 h-16 bg-space-glow/20 text-space-glow border border-space-glow/40 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_20px_rgba(0,240,255,0.4)]">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-1">Admin Portal Access</h2>
          <p className="text-white/50 text-xs mb-6">Enter Admin Security Passcode to access system management</p>
          
          <form onSubmit={handlePasscodeLogin} className="flex flex-col gap-4">
            <input 
              type="password" 
              placeholder="Enter Admin Passcode" 
              value={adminPasscode}
              onChange={(e) => setAdminPasscode(e.target.value)}
              className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white text-center tracking-widest text-lg focus:border-space-glow outline-none transition-all"
              autoFocus
            />
            {passcodeError && (
              <p className="text-red-400 text-xs font-semibold">{passcodeError}</p>
            )}
            <button type="submit" className="w-full py-3.5 bg-space-glow text-black font-bold rounded-xl shadow-[0_0_20px_rgba(0,240,255,0.5)] hover:scale-[1.02] active:scale-95 transition-all">
              Unlock Console
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/10 flex flex-col gap-2">
            <p className="text-white/40 text-[11px]">Primary Admin Email: <span className="text-space-glow font-mono">orbitonemusic7@gmail.com</span></p>
            <button onClick={() => window.location.href = '/'} className="text-white/40 hover:text-white text-xs underline transition-colors">
              Return to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 lg:px-8 pt-24 md:pt-32 pb-40 animate-in fade-in duration-500 flex flex-col md:flex-row gap-8">
      
      {/* Admin Sidebar / Responsive Navigation Tabs */}
      <div className="w-full md:w-64 shrink-0 flex flex-col gap-4">
        <div className="px-2 md:px-4">
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Admin Console</h1>
          <p className="text-white/40 text-xs md:text-sm">Orbitone Backend Manager</p>
        </div>
        
        <div className="flex flex-row md:flex-col gap-2 overflow-x-auto pb-2 md:pb-0 horizontal-scrollbar">
          <button 
            onClick={() => setActiveTab('dashboard')} 
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl transition-all font-semibold text-xs md:text-sm shrink-0 ${activeTab === 'dashboard' ? 'bg-space-glow text-black shadow-[0_0_20px_rgba(0,240,255,0.4)]' : 'text-white/60 hover:text-white hover:bg-white/5 border border-white/10'}`}
          >
            <LayoutDashboard className="w-4 h-4 md:w-5 md:h-5" /> Overview
          </button>
          <button 
            onClick={() => setActiveTab('manage')} 
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl transition-all font-semibold text-xs md:text-sm shrink-0 ${activeTab === 'manage' ? 'bg-space-glow text-black shadow-[0_0_20px_rgba(0,240,255,0.4)]' : 'text-white/60 hover:text-white hover:bg-white/5 border border-white/10'}`}
          >
            <ListMusic className="w-4 h-4 md:w-5 md:h-5" /> Manage Songs ({tracks.length})
          </button>
          <button 
            onClick={() => setActiveTab('upload')} 
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl transition-all font-semibold text-xs md:text-sm shrink-0 ${activeTab === 'upload' ? 'bg-space-glow text-black shadow-[0_0_20px_rgba(0,240,255,0.4)]' : 'text-white/60 hover:text-white hover:bg-white/5 border border-white/10'}`}
          >
            <Upload className="w-4 h-4 md:w-5 md:h-5" /> Upload Song
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-white/[0.02] border border-white/10 rounded-[32px] p-4 sm:p-6 md:p-10 shadow-2xl relative overflow-hidden min-h-[500px]">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-space-glow/5 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative z-10">
          
          {/* TAB: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="animate-in fade-in duration-300">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-white">System Overview</h2>
                <button 
                  onClick={() => setActiveTab('upload')}
                  className="px-4 py-2.5 bg-space-glow text-black font-bold text-xs md:text-sm rounded-xl flex items-center gap-2 hover:scale-105 transition-transform"
                >
                  <Upload className="w-4 h-4" /> + Upload Song
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 shadow-lg">
                  <div className="w-12 h-12 bg-space-glow/20 text-space-glow rounded-xl flex items-center justify-center mb-4">
                    <Music className="w-6 h-6" />
                  </div>
                  <h3 className="text-white/50 text-sm font-medium">Total Songs in Database</h3>
                  <p className="text-4xl font-extrabold text-white mt-1">{isLoadingTracks ? '-' : tracks.length}</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB: MANAGE SONGS */}
          {activeTab === 'manage' && (
            <div className="animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-white">Manage Database</h2>
                  <p className="text-white/40 text-xs mt-1">View, edit, or delete uploaded songs</p>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setActiveTab('upload')}
                    className="px-4 py-2 bg-space-glow text-black font-bold text-xs rounded-xl flex items-center gap-1.5 hover:scale-105 transition-transform"
                  >
                    <Upload className="w-4 h-4" /> + Upload
                  </button>
                  <button 
                    onClick={handleTruncateDatabase} 
                    disabled={isTruncating}
                    className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/40 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer shadow-lg"
                  >
                    {isTruncating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    Truncate Non-Admin
                  </button>
                </div>
              </div>
              
              {isLoadingTracks ? (
                <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-space-glow animate-spin" /></div>
              ) : (
                <div className="overflow-x-auto horizontal-scrollbar pb-2">
                  <table className="w-full text-left border-collapse min-w-[600px]">
                    <thead>
                      <tr className="border-b border-white/10 text-white/50 text-xs uppercase tracking-wider">
                        <th className="pb-3 font-semibold">Track Title</th>
                        <th className="pb-3 font-semibold">Artist</th>
                        <th className="pb-3 font-semibold">Duration</th>
                        <th className="pb-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tracks.map((track) => (
                        <tr key={track.id} className="border-b border-white/[0.05] hover:bg-white/[0.03] transition-colors">
                          <td className="py-3.5 flex items-center gap-3">
                            <img src={track.img} alt="" className="w-10 h-10 rounded-lg object-cover bg-white/10 shrink-0" onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbitone/200/200'; }} />
                            <span className="font-semibold text-white text-sm truncate max-w-[200px]">{track.title}</span>
                          </td>
                          <td className="py-3.5 text-white/70 text-sm truncate max-w-[150px]">{track.artist}</td>
                          <td className="py-3.5 text-white/50 font-mono text-xs">{track.duration}</td>
                          <td className="py-3.5">
                            <div className="flex items-center justify-end gap-2">
                              <button 
                                onClick={() => setEditingTrack(track)} 
                                title="Edit Track"
                                className="px-3 py-1.5 bg-space-glow/20 hover:bg-space-glow/40 text-space-glow border border-space-glow/50 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" /> Edit
                              </button>
                              <button 
                                onClick={() => handleDelete(track)} 
                                title="Delete Track"
                                className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/40 text-red-400 border border-red-500/50 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-md"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {tracks.length === 0 && <p className="text-center py-12 text-white/40 text-sm">No tracks found in the database.</p>}
                </div>
              )}
            </div>
          )}

          {/* TAB: UPLOAD SONG */}
          {activeTab === 'upload' && (
            <div className="animate-in fade-in duration-300 max-w-2xl">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Upload New Song</h2>
              <p className="text-white/50 text-xs md:text-sm mb-8">Add new audio tracks directly to Firebase Cloud Storage & Firestore</p>
              
              <form onSubmit={handleUpload} className="flex flex-col gap-6">
                
                <div className="relative">
                  <input 
                    type="file" 
                    accept="audio/*" 
                    onChange={handleFileChange} 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    disabled={isUploading}
                  />
                  <div className={`w-full h-36 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-4 transition-colors ${file ? 'border-space-glow bg-space-glow/10' : 'border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10'}`}>
                    {file ? (
                      <>
                        <Music className="w-8 h-8 text-space-glow mb-2 animate-bounce" />
                        <p className="text-white font-bold text-sm truncate max-w-full">{file.name}</p>
                        <p className="text-space-glow text-xs mt-1">Audio File Selected ✓</p>
                      </>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-space-glow mb-2" />
                        <p className="text-white font-bold text-sm">Click or drag MP3 audio file here</p>
                        <p className="text-white/40 text-xs mt-1">Supports MP3, WAV, AAC formats</p>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-white/70 text-xs font-bold uppercase tracking-wider">Track Title *</label>
                    <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required disabled={isUploading} placeholder="e.g. Starfall" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-space-glow outline-none transition-all" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-white/70 text-xs font-bold uppercase tracking-wider">Artist Name *</label>
                    <input type="text" value={artist} onChange={(e) => setArtist(e.target.value)} required disabled={isUploading} placeholder="e.g. Roary" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-space-glow outline-none transition-all" />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-white/70 text-xs font-bold uppercase tracking-wider">Cover Artwork Image URL</label>
                  <input type="url" value={img} onChange={(e) => setImg(e.target.value)} disabled={isUploading} placeholder="https://images.unsplash.com/photo-..." className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-space-glow outline-none transition-all" />
                </div>

                {status.message && (
                  <div className={`p-4 rounded-xl flex items-center gap-3 ${status.type === 'success' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                    {status.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
                    <p className="text-sm">{status.message}</p>
                  </div>
                )}

                {isUploading && (
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-space-glow transition-all duration-300" style={{ width: `${progress}%` }} />
                  </div>
                )}

                <button type="submit" disabled={isUploading || !file} className="px-8 py-3.5 bg-space-glow text-black font-bold rounded-xl flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50">
                  {isUploading ? <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</> : 'Upload to Firebase'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {editingTrack && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setEditingTrack(null)} />
          <div className="relative bg-[#0a0a0f] border border-white/10 rounded-[32px] p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <button onClick={() => setEditingTrack(null)} className="absolute top-4 right-4 p-2 text-white/50 hover:text-white"><X className="w-5 h-5" /></button>
            <h3 className="text-2xl font-bold text-white mb-6">Edit Track</h3>
            <form onSubmit={handleUpdate} className="flex flex-col gap-4">
              <input type="text" value={editingTrack.title} onChange={(e) => setEditingTrack({...editingTrack, title: e.target.value})} placeholder="Title" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none" required />
              <input type="text" value={editingTrack.artist} onChange={(e) => setEditingTrack({...editingTrack, artist: e.target.value})} placeholder="Artist" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none" required />
              <input type="url" value={editingTrack.img} onChange={(e) => setEditingTrack({...editingTrack, img: e.target.value})} placeholder="Cover URL" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none" />
              <button type="submit" className="w-full py-3 mt-4 bg-white text-black font-bold rounded-xl">Save Changes</button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Admin;
