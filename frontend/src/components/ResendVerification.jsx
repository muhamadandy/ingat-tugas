import { useState } from 'react';
import api from '../api/axios';
import { toast } from '../utils/toast';

const ResendVerification = ({ email }) => {
  const [resendEmail, setResendEmail] = useState(email || '');
  const [loading, setLoading] = useState(false);

  const handleResend = async (e) => {
    e.preventDefault();
    
    if (!resendEmail) {
      toast.error('Please enter your email address');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/resend-verification', { email: resendEmail });
      toast.success('Verification email sent successfully! Please check your inbox.');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to resend verification email. Please try again.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <p className="text-xs text-gray-600 mb-2">Didn't receive the email?</p>
      <form onSubmit={handleResend} className="flex gap-2">
        <input
          type="email"
          value={resendEmail}
          onChange={(e) => setResendEmail(e.target.value)}
          placeholder="Enter your email"
          className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Sending...' : 'Resend'}
        </button>
      </form>
    </div>
  );
};

export default ResendVerification;
