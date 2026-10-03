import React, { useState } from 'react';
import { X, Lock, Mail, User, Phone, Building2, Key, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ isOpen, onClose, initialMode = 'LOGIN' }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'LOGIN' | 'REGISTER'
  
  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Register form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [hostelId, setHostelId] = useState('');
  const [roomNo, setRoomNo] = useState('');
  const [building, setBuilding] = useState('Block A');
  const [floor, setFloor] = useState(1);
  const [department, setDepartment] = useState('Computer Science');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleDemoFill = (roleEmail) => {
    setEmail(roleEmail);
    setPassword('password123');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (mode === 'LOGIN') {
        await login(email, password);
      } else {
        await register({
          email,
          password,
          name,
          phone,
          rollNo,
          hostelId: hostelId || 'default-hostel',
          roomNo,
          building,
          floor,
          department
        });
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Hostel Guardian Security
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              {mode === 'LOGIN' ? 'Sign In to Your Account' : 'Register New Student'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Demo Credentials Quick Buttons */}
        {mode === 'LOGIN' && (
          <div className="p-4 bg-blue-50/60 border-b border-blue-100 space-y-2">
            <div className="text-[11px] font-bold text-blue-900 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              Quick-Fill Demo Credentials:
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => handleDemoFill('aarav.student@hostelguardian.edu')}
                className="px-2 py-1.5 rounded-lg bg-white text-[11px] font-semibold text-slate-700 border border-blue-200 hover:bg-blue-100/50 shadow-xs"
              >
                Student (Aarav)
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill('warden.ramesh@hostelguardian.edu')}
                className="px-2 py-1.5 rounded-lg bg-white text-[11px] font-semibold text-slate-700 border border-blue-200 hover:bg-blue-100/50 shadow-xs"
              >
                Warden (Ramesh)
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill('raju.plumber@hostelguardian.edu')}
                className="px-2 py-1.5 rounded-lg bg-white text-[11px] font-semibold text-slate-700 border border-blue-200 hover:bg-blue-100/50 shadow-xs"
              >
                Staff (Raju)
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="text-xs text-rose-700 bg-rose-50 p-2.5 rounded-lg border border-rose-200">
              {error}
            </div>
          )}

          {mode === 'REGISTER' && (
            <>
              <div>
                <label className="text-xs font-semibold text-slate-800 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rohan Sharma"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-800 block mb-1">Roll No. *</label>
                  <input
                    type="text"
                    required
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    placeholder="22CS0101"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-800 block mb-1">Room No. *</label>
                  <input
                    type="text"
                    required
                    value={roomNo}
                    onChange={(e) => setRoomNo(e.target.value)}
                    placeholder="A103"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 outline-none font-bold"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-800 block mb-1">Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. user@hostelguardian.edu"
              className="w-full text-xs p-2.5 rounded-xl border border-slate-300 outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-800 block mb-1">Password *</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full text-xs p-2.5 rounded-xl border border-slate-300 outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-300 transition-all disabled:opacity-50 mt-2"
          >
            {isSubmitting ? 'Authenticating...' : mode === 'LOGIN' ? 'Sign In' : 'Complete Registration'}
          </button>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'LOGIN' ? 'REGISTER' : 'LOGIN');
                setError('');
              }}
              className="text-xs text-blue-600 hover:text-blue-800 font-semibold"
            >
              {mode === 'LOGIN'
                ? "Don't have an account? Register as Student"
                : 'Already registered? Sign In'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
