import React, { useState, useEffect } from 'react';
import {
  X, Sparkles, AlertTriangle, Check, Upload,
  Image as ImageIcon, HelpCircle, Building2, MapPin
} from 'lucide-react';
import { api } from '../api/apiClient';

const CATEGORIES = [
  'Plumbing',
  'Electrical',
  'Cleaning',
  'Furniture',
  'Internet/Wi-Fi',
  'Bathroom',
  'Water Supply',
  'Security',
  'AC/Fan',
  'Common Area',
  'Other'
];

export default function CreateComplaintModal({ isOpen, onClose, onCreated, user }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [hostelId, setHostelId] = useState('');
  const [hostels, setHostels] = useState([]);
  const [building, setBuilding] = useState('Block A');
  const [floor, setFloor] = useState(1);
  const [roomNumber, setRoomNumber] = useState('');
  const [category, setCategory] = useState('');
  const [severity, setSeverity] = useState('MEDIUM');
  const [preferredContact, setPreferredContact] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Smart suggestion state
  const [suggestion, setSuggestion] = useState(null);
  const [isSuggesting, setIsSuggesting] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill from student profile
  useEffect(() => {
    async function loadHostels() {
      try {
        const res = await api.getHostels();
        setHostels(res.hostels || []);
        if (res.hostels && res.hostels.length > 0 && !hostelId) {
          setHostelId(user?.studentProfile?.hostelId || res.hostels[0].id);
        }
      } catch (err) {
        console.error('Failed to load hostels:', err);
      }
    }
    loadHostels();

    if (user?.studentProfile) {
      setRoomNumber(user.studentProfile.roomNo || '');
      setBuilding(user.studentProfile.building || 'Block A');
      setFloor(user.studentProfile.floor || 1);
      setPreferredContact(user.phone || '');
    }
  }, [isOpen, user]);

  // Debounced smart suggestion
  useEffect(() => {
    if (!description || description.trim().length < 8) {
      setSuggestion(null);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSuggesting(true);
      try {
        const res = await api.suggestClassification(title, description);
        if (res.suggestion) {
          setSuggestion(res.suggestion);
          // If category not manually selected, set it
          if (!category) {
            setCategory(res.suggestion.category);
          }
          if (severity === 'MEDIUM' && res.suggestion.severity) {
            setSeverity(res.suggestion.severity);
          }
        }
      } catch (err) {
        console.warn('Smart suggestion error:', err);
      } finally {
        setIsSuggesting(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [description, title]);

  if (!isOpen) return null;

  const handleApplySuggestion = () => {
    if (suggestion) {
      setCategory(suggestion.category);
      setSeverity(suggestion.severity);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const res = await api.uploadFile(file);
      setImageUrl(res.url);
    } catch (err) {
      setError('Failed to upload image. Please try an image URL instead.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !hostelId || !roomNumber) {
      setError('Please fill in all mandatory fields.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await api.createComplaint({
        title,
        description,
        hostelId,
        building,
        floor: parseInt(floor) || 1,
        roomNumber,
        category: category || 'Other',
        severity,
        preferredContact,
        images: imageUrl ? [{ url: imageUrl, caption: 'Complaint initial photo' }] : []
      });

      onCreated();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to file complaint.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto border border-slate-200">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-2xl">
          <div>
            <span className="text-xs font-semibold text-blue-200 uppercase tracking-wider">
              Hostel Maintenance Portal
            </span>
            <h2 className="text-xl font-bold">Report a Hostel Problem</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-xl">
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="text-xs font-semibold text-slate-800 block mb-1">
              Complaint Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Water is continuously leaking from bathroom ceiling"
              className="w-full text-sm p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-800">
                Detailed Description *
              </label>
              {isSuggesting && (
                <span className="text-[11px] text-blue-600 flex items-center gap-1 animate-pulse">
                  <Sparkles className="w-3 h-3" />
                  Analyzing with smart classification...
                </span>
              )}
            </div>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the exact location, symptoms, and urgency (e.g. Water leaking through false ceiling in bathroom, tile floor is flooded)."
              className="w-full text-sm p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none leading-relaxed"
            />
          </div>

          {/* Smart Classification Suggestion Banner */}
          {suggestion && (
            <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 border border-blue-200 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900">
                      Smart Classification Suggestion
                    </span>
                    <span className="ml-2 text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-blue-200/60 text-blue-800">
                      {Math.round(suggestion.confidence * 100)}% Confidence
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleApplySuggestion}
                  className="text-xs bg-white hover:bg-blue-600 hover:text-white text-blue-700 font-semibold px-2.5 py-1 rounded-lg border border-blue-200 shadow-sm transition-all"
                >
                  Use Suggested
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 pt-1 border-t border-blue-100">
                <span>Suggested Category: <b className="text-blue-900 font-semibold">{suggestion.category}</b></span>
                <span>Suggested Severity: <b className="text-blue-900 font-semibold">{suggestion.severity}</b></span>
                <span>Est. Response SLA: <b className="text-blue-900 font-semibold">{suggestion.suggestedResponseHours}h</b></span>
              </div>
              <p className="text-[11px] text-slate-500 italic">
                *Clearly labeled AI/rules suggestion. You can manually adjust category or severity below.
              </p>
            </div>
          )}

          {/* Category & Severity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-800 block mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-sm p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              >
                <option value="">Select Category</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-800 block mb-1">
                Severity Level *
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full text-sm p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              >
                <option value="LOW">LOW (Non-urgent / Cosmetic)</option>
                <option value="MEDIUM">MEDIUM (Moderate disruption)</option>
                <option value="HIGH">HIGH (Major plumbing/power outage)</option>
                <option value="CRITICAL">CRITICAL (Fire, shock, flooding emergency)</option>
              </select>
            </div>
          </div>

          {/* Location details */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Hostel *</label>
              <select
                value={hostelId}
                onChange={(e) => setHostelId(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
              >
                {hostels.map(h => (
                  <option key={h.id} value={h.id}>{h.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Block / Wing</label>
              <input
                type="text"
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Floor</label>
              <input
                type="number"
                min="0"
                max="10"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Room No. *</label>
              <input
                type="text"
                required
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="e.g. A103"
                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white font-semibold"
              />
            </div>
          </div>

          {/* Photo upload / URL */}
          <div>
            <label className="text-xs font-semibold text-slate-800 block mb-1">
              Upload Complaint Photo / Proof
            </label>
            <div className="flex flex-col sm:flex-row gap-3 items-center">
              <label className="cursor-pointer flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-300 transition-colors w-full sm:w-auto">
                <Upload className="w-4 h-4 text-slate-500" />
                <span>{isUploading ? 'Uploading...' : 'Choose File'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <div className="text-xs text-slate-400 font-medium">OR</div>

              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Paste Image URL directly (e.g. https://...)"
                className="flex-1 text-xs p-2.5 rounded-xl border border-slate-300 outline-none w-full"
              />
            </div>

            {imageUrl && (
              <div className="mt-3 flex items-center gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="w-16 h-16 object-cover rounded-lg border border-slate-300"
                />
                <div className="flex-1 text-xs text-slate-600 truncate">
                  <span className="font-semibold text-slate-900 block">Attached Photo Preview</span>
                  <span className="text-[11px] text-slate-400 truncate">{imageUrl}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="p-1 text-slate-400 hover:text-rose-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Preferred Contact */}
          <div>
            <label className="text-xs font-semibold text-slate-800 block mb-1">
              Preferred Contact Number / Phone
            </label>
            <input
              type="text"
              value={preferredContact}
              onChange={(e) => setPreferredContact(e.target.value)}
              placeholder="e.g. +91 98765 43210"
              className="w-full text-xs p-2.5 rounded-xl border border-slate-300 outline-none"
            />
          </div>

          {/* Footer buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-xs font-medium text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-200 transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting Problem...' : 'Submit Complaint'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
