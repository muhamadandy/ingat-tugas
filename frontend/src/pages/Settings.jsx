import { useState, useEffect } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import { toast } from '../utils/toast';
import { Cog6ToothIcon } from '@heroicons/react/24/outline';

const Settings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [reminderDays, setReminderDays] = useState([3, 1, 0]);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    fetchPreferences();
  }, []);

  const fetchPreferences = async () => {
    try {
      setLoading(true);
      const response = await api.get('/notifications/preferences');
      setEnabled(response.data.enabled ?? true);
      setReminderDays(response.data.reminderDays ?? [3, 1, 0]);
    } catch (error) {
      console.error('Error fetching preferences:', error);
      toast.error('Failed to load notification preferences');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleReminderDay = (day) => {
    if (reminderDays.includes(day)) {
      setReminderDays(reminderDays.filter(d => d !== day));
    } else {
      setReminderDays([...reminderDays, day].sort((a, b) => b - a));
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await api.put('/notifications/preferences', {
        enabled,
        reminderDays
      });
      toast.success('Notification preferences saved successfully');
    } catch (error) {
      console.error('Error saving preferences:', error);
      const message = error.response?.data?.message || 'Failed to save preferences';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleTestNotification = async () => {
    try {
      setTesting(true);
      const response = await api.post('/notifications/test-notification');
      toast.success(
        `Test completed: ${response.data.notificationsSent} notifications sent, ${response.data.totalChecked} tasks checked`
      );
    } catch (error) {
      console.error('Error testing notification:', error);
      const message = error.response?.data?.message || 'Failed to test notification';
      toast.error(message);
    } finally {
      setTesting(false);
    }
  };

  const availableDays = [0, 1, 3, 5, 7];
  const dayLabels = {
    0: 'Hari ini (0 hari)',
    1: '1 hari sebelum',
    3: '3 hari sebelum',
    5: '5 hari sebelum',
    7: '7 hari sebelum'
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading settings...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-2">
              <Cog6ToothIcon className="h-8 w-8 text-blue-600" />
              <h1 className="text-3xl font-bold text-gray-900">Pengaturan</h1>
            </div>
            <p className="text-gray-600">Kelola preferensi notifikasi email Anda</p>
          </div>

          {/* Notification Preferences Card */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Preferensi Notifikasi Email
            </h2>

            {/* Enable/Disable Toggle */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-base font-medium text-gray-900">
                    Aktifkan Notifikasi Email
                  </label>
                  <p className="text-sm text-gray-500 mt-1">
                    Terima email pengingat untuk tugas yang akan deadline
                  </p>
                </div>
                <button
                  onClick={() => setEnabled(!enabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                    enabled ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Reminder Days Selection */}
            {enabled && (
              <div className="mb-8">
                <label className="block text-base font-medium text-gray-900 mb-3">
                  Hari Pengingat
                </label>
                <p className="text-sm text-gray-500 mb-4">
                  Pilih hari sebelum deadline untuk menerima email pengingat:
                </p>
                <div className="space-y-3">
                  {availableDays.map((day) => (
                    <label
                      key={day}
                      className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={reminderDays.includes(day)}
                        onChange={() => handleToggleReminderDay(day)}
                        className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="text-gray-900">{dayLabels[day]}</span>
                    </label>
                  ))}
                </div>
                {reminderDays.length === 0 && (
                  <p className="text-sm text-red-600 mt-2">
                    Pilih setidaknya satu hari pengingat
                  </p>
                )}
              </div>
            )}

            {/* Save Button */}
            <div className="flex items-center justify-between pt-6 border-t border-gray-200">
              <button
                onClick={handleSave}
                disabled={saving || (enabled && reminderDays.length === 0)}
                className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                  saving || (enabled && reminderDays.length === 0)
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>

              {/* Test Notification Button */}
              <button
                onClick={handleTestNotification}
                disabled={testing}
                className={`px-6 py-2 rounded-lg font-medium transition-colors border ${
                  testing
                    ? 'bg-gray-100 text-gray-400 border-gray-300 cursor-not-allowed'
                    : 'bg-white hover:bg-gray-50 text-blue-600 border-blue-600'
                }`}
              >
                {testing ? 'Menguji...' : 'Uji Notifikasi'}
              </button>
            </div>
          </div>

          {/* Info Card */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              ℹ️ Informasi
            </h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Email notifikasi dikirim otomatis setiap hari pukul 07:00 WIB</li>
              <li>• Notifikasi hanya dikirim untuk tugas dengan status "Pending"</li>
              <li>• Email Anda harus terverifikasi untuk menerima notifikasi</li>
              <li>• Gunakan tombol "Uji Notifikasi" untuk menguji sistem secara manual</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};

export default Settings;

