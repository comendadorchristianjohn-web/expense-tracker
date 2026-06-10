import React, { useState, useRef } from "react";
import { X, Upload, Check, Camera, Loader2, User as UserIcon } from "lucide-react";
import { User, api } from "../lib/api";

interface ProfileModalProps {
  user: User;
  onClose: () => void;
  onUpdate: (updatedUser: User) => void;
}

const PRESET_AVATARS = [
  "https://api.dicebear.com/7.x/notionists/svg?seed=Felix",
  "https://api.dicebear.com/7.x/notionists/svg?seed=Annie",
  "https://api.dicebear.com/7.x/notionists/svg?seed=Jack",
  "https://api.dicebear.com/7.x/notionists/svg?seed=George",
  "https://api.dicebear.com/7.x/notionists/svg?seed=Lilly",
  "https://api.dicebear.com/7.x/notionists/svg?seed=Zoe",
];

export default function ProfileModal({ user, onClose, onUpdate }: ProfileModalProps) {
  const nameRef = useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = useState<string | null>(user.avatar || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = async () => {
    const currentName = nameRef.current?.value || "";
    if (!currentName.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const updatedUser = await api.updateProfile({ name: currentName.trim(), avatar: avatar || undefined });
      onUpdate(updatedUser);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to update profile");
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 4.5 * 1024 * 1024) {
      setError("File is too large. Please select an image under 4MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setAvatar(base64);
    };
    reader.onerror = () => {
      setError("Failed to read the file.");
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-800">Edit Profile</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar">
          {error && (
            <div className="mb-6 rounded-xl bg-red-50 p-4 border border-red-100">
              <p className="text-sm text-red-600 font-medium">{error}</p>
            </div>
          )}

          {/* Avatar Section */}
          <div className="mb-8 flex flex-col items-center">
            <div className="relative group mb-4">
              <div className="h-24 w-24 rounded-full border-4 border-white shadow-lg overflow-hidden bg-violet-50 flex items-center justify-center">
                {avatar ? (
                  <img src={avatar} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-3xl font-black text-violet-600 uppercase">{user.name?.[0] || "?"}</span>
                )}
              </div>
              
              {/* Upload Overlay */}
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-slate-900/40 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <Camera className="h-6 w-6 text-white mb-1" />
                <span className="text-[10px] font-bold text-white">UPLOAD</span>
              </button>
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden" 
              />
            </div>
            
            <p className="text-xs text-slate-500 font-medium mb-4">Or choose a preset avatar:</p>
            <div className="flex flex-wrap justify-center gap-3">
              {PRESET_AVATARS.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => setAvatar(preset)}
                  className={`relative h-12 w-12 rounded-full overflow-hidden border-2 transition-all ${avatar === preset ? "border-violet-500 scale-110 shadow-md" : "border-slate-100 hover:border-slate-300 hover:scale-105"}`}
                >
                  <img src={preset} alt={`Preset ${idx + 1}`} className="h-full w-full object-cover bg-slate-50" />
                  {avatar === preset && (
                    <div className="absolute inset-0 bg-violet-500/20 flex items-center justify-center">
                      <div className="bg-violet-500 rounded-full p-0.5"><Check className="h-3 w-3 text-white" /></div>
                    </div>
                  )}
                </button>
              ))}
              <button
                onClick={() => setAvatar(null)}
                className={`flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all bg-slate-50 ${!avatar ? "border-violet-500 scale-110 shadow-md text-violet-600" : "border-slate-100 hover:border-slate-300 hover:scale-105 text-slate-400"}`}
                title="Use Initials"
              >
                <span className="text-sm font-bold uppercase">{user.name?.[0] || "?"}</span>
              </button>
            </div>
          </div>

          {/* Name Section */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Display Name</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                <UserIcon className="h-4 w-4" />
              </span>
              <input 
                type="text" 
                defaultValue={user.name} 
                ref={nameRef}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-3.5 text-sm font-semibold text-slate-800 outline-none focus:border-violet-500 focus:bg-white focus:ring-1 focus:ring-violet-500 transition-all" 
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 text-sm font-bold text-white hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-violet-600/20 transition-all"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
          </button>
        </div>

      </div>
    </div>
  );
}
