import { useQuery } from '@tanstack/react-query';
import { Key, CheckCircle } from 'lucide-react';

async function getLicenseStatus() {
  return await window.electronAPI.invoke('license:check-status');
}

async function getDeviceId() {
  return await window.electronAPI.invoke('license:get-device-id');
}

export default function LicensePage() {
  const { data: licenseStatus } = useQuery({
    queryKey: ['license'],
    queryFn: getLicenseStatus,
  });

  const { data: deviceId } = useQuery({
    queryKey: ['deviceId'],
    queryFn: getDeviceId,
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">License</h2>

      <div className="bg-gray-800 rounded-lg p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-3 bg-green-600 rounded-full">
            <CheckCircle className="h-8 w-8 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold">Activated</h3>
            <p className="text-gray-400">Video Uniqueizer Pro is fully activated</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="bg-gray-700 rounded-lg p-4">
            <p className="text-gray-400 text-sm">Status</p>
            <p className="text-lg font-medium text-green-400">
              {licenseStatus?.activated ? 'Active' : 'Inactive'}
            </p>
          </div>

          <div className="bg-gray-700 rounded-lg p-4">
            <p className="text-gray-400 text-sm">Device ID</p>
            <p className="text-lg font-medium font-mono text-sm truncate">
              {deviceId || 'Loading...'}
            </p>
          </div>
        </div>

        {licenseStatus?.expiresAt && (
          <div className="mt-4 bg-gray-700 rounded-lg p-4">
            <p className="text-gray-400 text-sm">Expires</p>
            <p className="text-lg font-medium">
              {new Date(licenseStatus.expiresAt).toLocaleDateString()}
            </p>
          </div>
        )}

        <div className="mt-6 p-4 bg-blue-900/30 border border-blue-800 rounded-lg">
          <div className="flex items-start gap-3">
            <Key className="h-5 w-5 text-blue-400 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-400">STUB Mode</h4>
              <p className="text-sm text-gray-400 mt-1">
                This application is running in development mode with a stub license.
                All features are available for testing purposes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
