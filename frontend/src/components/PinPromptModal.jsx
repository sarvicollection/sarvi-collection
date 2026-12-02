import { useEffect, useRef, useState } from 'react';
import { Lock, X } from 'lucide-react';
import { adminApi } from '../api/adminApi';

export default function PinPromptModal({ open, title, description, onSuccess, onClose }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setPin('');
      setError('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (pin.length !== 4) {
      setError('Please enter a 4-digit PIN');
      return;
    }
    setVerifying(true);
    setError('');
    try {
      const res = await adminApi.verifyPrivacyPin(pin);
      if (res?.valid) {
        onSuccess();
        onClose();
      } else {
        setError('Incorrect PIN');
        setPin('');
        inputRef.current?.focus();
      }
    } catch {
      setError('Failed to verify PIN');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white border border-[#E6D5B8] rounded-xl max-w-xs w-full p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#4A3525] flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#B8860B]" />
            {title || 'Enter Privacy PIN'}
          </h3>
          <button type="button" onClick={onClose} className="text-[#7A6351] hover:text-[#4A3525]">
            <X className="w-4 h-4" />
          </button>
        </div>

        {description && <p className="text-xs text-[#7A6351]">{description}</p>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            ref={inputRef}
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="••••"
            className="w-full px-3.5 py-2.5 text-center text-lg font-mono tracking-[0.5em] border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
          />

          {error && <p className="text-xs font-medium text-red-600 text-center">{error}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-medium border border-[#E6D5B8] rounded-lg text-[#5C3D2E] hover:bg-[#FBF7F0]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={verifying}
              className="px-4 py-1.5 text-xs font-semibold bg-[#5C3D2E] text-white rounded-lg hover:bg-[#4A3525] disabled:bg-neutral-400"
            >
              {verifying ? 'Checking...' : 'Unlock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

