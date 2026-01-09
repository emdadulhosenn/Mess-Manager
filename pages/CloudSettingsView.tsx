
import React, { useState } from 'react';
import { ICONS, API_BASE } from '../constants';
import { MessMonthData } from '../types';

interface Props {
  messId: string | null;
  setMessId: (id: string | null) => void;
  data: MessMonthData[];
}

const CloudSettingsView: React.FC<Props> = ({ messId, setMessId, data }) => {
  const [inputValue, setInputValue] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const createMessOnCloud = async () => {
    setLoading(true);
    try {
      // Create a new bin on JSONBin or similar API
      const response = await fetch(`${API_BASE}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Master-Key': process.env.API_KEY || '',
          'X-Bin-Private': 'true'
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) throw new Error('Cloud creation failed');
      
      const result = await response.json();
      const newId = result.metadata.id;
      setMessId(newId);
    } catch (e) {
      console.error(e);
      alert('Failed to connect to cloud. Ensure API_KEY is set in environment.');
    } finally {
      setLoading(false);
    }
  };

  const joinMess = () => {
    if (inputValue.trim()) {
      setMessId(inputValue.trim());
      setInputValue('');
    }
  };

  const copyLink = () => {
    const url = `${window.location.origin}${window.location.pathname}?messId=${messId}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="text-center space-y-2">
        <div className={`inline-flex p-4 rounded-full ${messId ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
          {messId ? ICONS.Cloud : ICONS.CloudOff}
        </div>
        <h2 className="text-2xl font-bold text-slate-800">
          {messId ? 'Online Mode Active' : 'Go Online'}
        </h2>
        <p className="text-sm text-slate-500 max-w-xs mx-auto">
          {messId 
            ? 'Your mess data is now synced to the cloud. Share your Mess ID with others to collaborate.' 
            : 'Synchronize your mess accounts across devices and members in real-time on Netlify.'}
        </p>
      </div>

      {messId ? (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Mess ID</span>
            <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200 overflow-hidden">
              <span className="flex-1 font-mono font-bold text-blue-600 truncate">{messId}</span>
              <button 
                onClick={copyLink}
                className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-colors flex-shrink-0"
                title="Copy Share Link"
              >
                {copied ? <span className="text-xs font-bold text-green-600">Copied!</span> : ICONS.Share}
              </button>
            </div>
          </div>

          <div className="pt-4 border-t">
            <button 
              onClick={() => setMessId(null)}
              className="w-full py-3 px-4 rounded-xl border-2 border-red-100 text-red-600 font-bold hover:bg-red-50 transition-colors"
            >
              Disconnect Cloud
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <button 
            onClick={createMessOnCloud}
            disabled={loading}
            className={`w-full bg-blue-600 text-white py-4 px-6 rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-2 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {loading ? <div className="animate-spin">{ICONS.Sync}</div> : ICONS.Plus} 
            {loading ? 'Connecting...' : 'Create New Online Mess'}
          </button>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-slate-50 px-2 text-slate-400 font-bold tracking-widest">OR</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-3">
             <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Join Existing Mess</label>
             <div className="flex gap-2">
                <input 
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Paste Mess ID here"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                />
                <button 
                  onClick={joinMess}
                  className="bg-slate-800 text-white px-6 rounded-xl font-bold text-sm hover:bg-slate-900 transition-colors"
                >
                  Join
                </button>
             </div>
          </div>
        </div>
      )}

      <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
        <h4 className="text-sm font-bold text-blue-800 mb-2 flex items-center gap-2">
          {ICONS.Link} Online Collaboration
        </h4>
        <ul className="text-xs text-blue-700/80 space-y-2">
          <li>• Deployed on Netlify for 24/7 availability.</li>
          <li>• Any member with the ID can input and update data.</li>
          <li>• Changes auto-sync every few seconds for all active users.</li>
          <li>• Perfect for multi-member mess houses to track shared costs.</li>
        </ul>
      </div>
    </div>
  );
};

export default CloudSettingsView;
