import React, { useState } from 'react';
import Button from '../../components/Button';
import toast from 'react-hot-toast';
import {
  FiSettings,
  FiGlobe,
  FiDollarSign,
  FiMail,
  FiLock,
  FiShield,
  FiSave,
} from 'react-icons/fi';

const AdminSettings = () => {
  const [storeConfig, setStoreConfig] = useState({
    storeName: 'ShopVerse Official Store',
    contactEmail: 'support@shopverse.io',
    currency: 'USD ($)',
    freeShippingThreshold: '100.00',
    taxRate: '8.0',
    allowGuestCheckout: true,
    stripeLiveMode: false,
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success('Store settings saved successfully.');
    }, 500);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-heading">
          Store Configuration
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
          Manage currency, tax calculations, free shipping thresholds, and platform preferences.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* General Store Details */}
        <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-neutral-900 font-heading uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-neutral-100">
            <FiGlobe className="text-indigo-600" /> General Store Info
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-neutral-700 mb-1 uppercase tracking-wider">
                Store Name
              </label>
              <input
                type="text"
                value={storeConfig.storeName}
                onChange={(e) =>
                  setStoreConfig({ ...storeConfig, storeName: e.target.value })
                }
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1 uppercase tracking-wider">
                Support Email
              </label>
              <input
                type="email"
                value={storeConfig.contactEmail}
                onChange={(e) =>
                  setStoreConfig({ ...storeConfig, contactEmail: e.target.value })
                }
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Pricing & Checkout Rules */}
        <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-neutral-900 font-heading uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-neutral-100">
            <FiDollarSign className="text-indigo-600" /> Checkout & Tax Rates
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-neutral-700 mb-1 uppercase tracking-wider">
                Base Currency
              </label>
              <input
                type="text"
                disabled
                value={storeConfig.currency}
                className="w-full p-2.5 bg-neutral-100 border border-neutral-200 rounded-xl text-neutral-500 font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1 uppercase tracking-wider">
                Free Shipping Over ($)
              </label>
              <input
                type="number"
                step="1"
                value={storeConfig.freeShippingThreshold}
                onChange={(e) =>
                  setStoreConfig({
                    ...storeConfig,
                    freeShippingThreshold: e.target.value,
                  })
                }
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1 uppercase tracking-wider">
                Estimated Sales Tax (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={storeConfig.taxRate}
                onChange={(e) =>
                  setStoreConfig({ ...storeConfig, taxRate: e.target.value })
                }
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Security & Payment Gateways */}
        <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm space-y-4 text-xs">
          <h2 className="text-sm font-bold text-neutral-900 font-heading uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-neutral-100">
            <FiShield className="text-indigo-600" /> Payment & Security Gateway
          </h2>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-xl">
              <div>
                <p className="font-bold text-neutral-900">Stripe Payment Gateway</p>
                <p className="text-neutral-500">Currently operating in Test Sandbox Mode (sk_test_...)</p>
              </div>
              <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase">
                Active
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-xl">
              <div>
                <p className="font-bold text-neutral-900">JWT Session Authentication</p>
                <p className="text-neutral-500">7-day expiration with secure httpOnly cookie & Bearer token headers</p>
              </div>
              <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase">
                Secured
              </span>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            isLoading={isSaving}
            className="py-3 px-6 rounded-xl text-xs font-semibold shadow-sm inline-flex items-center gap-2"
          >
            <FiSave className="w-4 h-4" /> Save Settings
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;
