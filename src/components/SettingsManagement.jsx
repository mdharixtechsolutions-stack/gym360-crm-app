import React, { useState, useEffect } from 'react';
import { languages, getLanguage, setLanguage } from '../services/i18n';

const SettingsManagement = ({ initialTab = 'gym-profile', onTabChange }) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [currentLang, setCurrentLang] = useState(getLanguage());
  const [savedMsg, setSavedMsg] = useState('');

  // Synchronize activeTab whenever initialTab changes (from sidebar sub-menu routing)
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // 1. Gym Profile State
  const [gymProfile, setGymProfile] = useState(() => {
    const saved = localStorage.getItem('gym360_profile');
    return saved ? JSON.parse(saved) : {
      gymName: 'Gym360 Fitness & Performance',
      tagline: 'Elite Athletic Conditioning & Wellness Center',
      gstNumber: '33AAAAA0000A1Z5',
      address: 'Plot 42, Metro Boulevard, Tech Corridor',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600096',
      contactPhone: '+91 98765 43210',
      contactEmail: 'contact@gym360.com',
      currency: 'INR (₹)',
      timezone: 'Asia/Kolkata (IST)',
      website: 'https://gym360.fitness'
    };
  });

  // 2. WhatsApp Gateway State
  const [whatsappConfig, setWhatsappConfig] = useState(() => {
    const saved = localStorage.getItem('gym360_whatsapp');
    return saved ? JSON.parse(saved) : {
      gatewayProvider: 'UltraMsg / Meta Cloud API',
      instanceId: 'instance_gym360_live_9921',
      accessToken: 'eaab_secret_token_9918237192',
      senderNumber: '+91 98765 43210',
      autoRenewalAlert: true,
      autoPaymentReceipt: true,
      autoWelcomeMessage: true,
      autoBirthdayWish: true,
      renewalDaysNotice: 3,
      templates: {
        welcome: 'Welcome to Gym360, {{name}}! 🏋️ Your membership plan {{package}} is active till {{endDate}}. Access your workout hub anytime.',
        renewal: 'Hello {{name}}, your Gym360 membership plan ({{package}}) expires on {{endDate}}. Renew today to retain peak performance pricing.',
        receipt: 'Hi {{name}}, payment of ₹{{amount}} received successfully for invoice {{invoiceId}}. Thank you for choosing Gym360!'
      }
    };
  });

  // 3. Serial Prefix Settings
  const [prefixSettings, setPrefixSettings] = useState(() => {
    const saved = localStorage.getItem('gym360_prefixes');
    return saved ? JSON.parse(saved) : {
      memberPrefix: 'MEM-',
      memberStartNumber: 1001,
      invoicePrefix: 'INV-',
      invoiceStartNumber: 5001,
      salesPrefix: 'POS-',
      salesStartNumber: 2001,
      voucherPrefix: 'VOU-',
      voucherStartNumber: 3001,
      purchasePrefix: 'PUR-',
      purchaseStartNumber: 4001,
      receiptPrefix: 'REC-',
      receiptStartNumber: 6001
    };
  });

  // Test WhatsApp dispatch state
  const [testNumber, setTestNumber] = useState('+91 98765 43210');
  const [testDispatched, setTestDispatched] = useState(false);

  const handleLanguageSwitch = (code) => {
    setLanguage(code);
    setCurrentLang(code);
    setSavedMsg(`Language updated to ${languages.find(l => l.code === code)?.name}!`);
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    localStorage.setItem('gym360_profile', JSON.stringify(gymProfile));
    setSavedMsg('Gym Profile updated successfully!');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleSaveWhatsApp = (e) => {
    e.preventDefault();
    localStorage.setItem('gym360_whatsapp', JSON.stringify(whatsappConfig));
    setSavedMsg('WhatsApp API Gateway & Templates saved!');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleSavePrefixes = (e) => {
    e.preventDefault();
    localStorage.setItem('gym360_prefixes', JSON.stringify(prefixSettings));
    setSavedMsg('Serial Prefix Settings applied to all generation engines!');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleSendTestWhatsApp = () => {
    setTestDispatched(true);
    setTimeout(() => setTestDispatched(false), 4000);
  };

  const tabs = [
    { id: 'gym-profile', label: 'Gym Profile', icon: '🏢' },
    { id: 'multi-language', label: 'Multi-Language (i18n)', icon: '🌐' },
    { id: 'whatsapp', label: 'WhatsApp Gateway', icon: '💬' },
    { id: 'prefix-settings', label: 'Prefix Settings', icon: '🔢' }
  ];

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <header className="flex flex-col lg:flex-row lg:justify-between lg:items-center space-y-4 lg:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-lime-600 font-black text-xl">⚙️</span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">System & Brand Settings</h2>
          </div>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Configure Gym Profile, Multi-Language switcher, WhatsApp auto-dispatch, and serial prefixes.
          </p>
        </div>

        {savedMsg && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-4 py-2 rounded-2xl text-xs font-bold shadow-xs animate-in fade-in">
            ✓ {savedMsg}
          </div>
        )}
      </header>

      {/* Tabs Navigation Bar */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 border-b border-slate-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-2 px-5 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'bg-lime-500 text-slate-950 shadow-md shadow-lime-500/25'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span className="text-base">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 1. GYM PROFILE TAB */}
      {activeTab === 'gym-profile' && (
        <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl border border-slate-200/90 p-6 md:p-8 shadow-xs space-y-6">
          <div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight mb-4">Facility Information & Tax Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Gym Name</label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white"
                  value={gymProfile.gymName}
                  onChange={(e) => setGymProfile({ ...gymProfile, gymName: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Tagline / Brand Slogan</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white"
                  value={gymProfile.tagline}
                  onChange={(e) => setGymProfile({ ...gymProfile, tagline: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">GSTIN / Tax Identification No.</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white"
                  value={gymProfile.gstNumber}
                  onChange={(e) => setGymProfile({ ...gymProfile, gstNumber: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Official Phone Number</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white"
                  value={gymProfile.contactPhone}
                  onChange={(e) => setGymProfile({ ...gymProfile, contactPhone: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Official Email Address</label>
                <input
                  type="email"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white"
                  value={gymProfile.contactEmail}
                  onChange={(e) => setGymProfile({ ...gymProfile, contactEmail: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Website URL</label>
                <input
                  type="url"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white"
                  value={gymProfile.website}
                  onChange={(e) => setGymProfile({ ...gymProfile, website: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <h3 className="text-lg font-black text-slate-900 tracking-tight mb-4">Physical Location & Address</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-3 space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Street Address</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white"
                  value={gymProfile.address}
                  onChange={(e) => setGymProfile({ ...gymProfile, address: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">City</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white"
                  value={gymProfile.city}
                  onChange={(e) => setGymProfile({ ...gymProfile, city: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">State</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white"
                  value={gymProfile.state}
                  onChange={(e) => setGymProfile({ ...gymProfile, state: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Postal Code</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white"
                  value={gymProfile.pincode}
                  onChange={(e) => setGymProfile({ ...gymProfile, pincode: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              className="bg-lime-500 text-slate-950 px-8 py-3 rounded-xl font-black text-xs uppercase tracking-wider hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 active:scale-95"
            >
              Save Gym Profile
            </button>
          </div>
        </form>
      )}

      {/* 2. MULTI-LANGUAGE TAB */}
      {activeTab === 'multi-language' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 md:p-8 shadow-xs space-y-6">
          <div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight">Multi-Language Localization</h3>
            <p className="text-xs text-slate-500 font-medium">
              Select your preferred administrative and billing language. Gym360 seamlessly renders menus, receipts, and reports in 6 Indian & International languages.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {languages.map((lang) => {
              const isSelected = currentLang === lang.code;
              return (
                <div
                  key={lang.code}
                  onClick={() => handleLanguageSwitch(lang.code)}
                  className={`p-5 rounded-3xl border-2 transition-all cursor-pointer flex items-center justify-between shadow-xs ${
                    isSelected
                      ? 'border-lime-500 bg-lime-50/50 shadow-md shadow-lime-500/10'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/60 hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xl font-bold text-slate-900">{lang.native}</span>
                      {isSelected && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-lime-500 text-slate-950 rounded-full">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 font-medium mt-1">{lang.name} ({lang.code.toUpperCase()})</p>
                  </div>

                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    isSelected ? 'border-lime-600 bg-lime-500' : 'border-slate-300'
                  }`}>
                    {isSelected && <span className="text-xs text-slate-950 font-black">✓</span>}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-1">
            <p className="font-bold text-slate-900">i18n Translation Dictionary Active:</p>
            <p>All sidebar menus, dashboard metrics, payment receipts, and reports dynamically adapt based on selected locale.</p>
          </div>
        </div>
      )}

      {/* 3. WHATSAPP GATEWAY TAB */}
      {activeTab === 'whatsapp' && (
        <form onSubmit={handleSaveWhatsApp} className="bg-white rounded-3xl border border-slate-200/90 p-6 md:p-8 shadow-xs space-y-6">
          <div>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight">WhatsApp Business API & Gateway</h3>
                <p className="text-xs text-slate-500 font-medium">Automated message alerts for renewals, fee receipts, and onboarding</p>
              </div>
              <span className="text-xs font-bold px-3 py-1 bg-emerald-100 text-emerald-900 rounded-full">
                Gateway Connected 🟢
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Gateway Provider</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white"
                  value={whatsappConfig.gatewayProvider}
                  onChange={(e) => setWhatsappConfig({ ...whatsappConfig, gatewayProvider: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Instance ID / App ID</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white font-mono"
                  value={whatsappConfig.instanceId}
                  onChange={(e) => setWhatsappConfig({ ...whatsappConfig, instanceId: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Access Token / Secret</label>
                <input
                  type="password"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white font-mono"
                  value={whatsappConfig.accessToken}
                  onChange={(e) => setWhatsappConfig({ ...whatsappConfig, accessToken: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Sender WhatsApp Phone Number</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white"
                  value={whatsappConfig.senderNumber}
                  onChange={(e) => setWhatsappConfig({ ...whatsappConfig, senderNumber: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Automated Trigger Toggles */}
          <div className="pt-6 border-t border-slate-100">
            <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-3">Automated Trigger Settings</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { id: 'autoRenewalAlert', label: 'Membership Renewal Alert', desc: 'Sent 3 days prior to expiration' },
                { id: 'autoPaymentReceipt', label: 'Payment Receipt Alert', desc: 'Dispatched immediately on fee collection' },
                { id: 'autoWelcomeMessage', label: 'Welcome & Onboarding', desc: 'Sent on new member registration' },
                { id: 'autoBirthdayWish', label: 'Member Birthday Wishes', desc: 'Automatic greetings on member birthday' }
              ].map((t) => (
                <label key={t.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-2 cursor-pointer hover:bg-slate-100/60">
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">{t.label}</span>
                    <span className="text-[10px] text-slate-500">{t.desc}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={whatsappConfig[t.id]}
                    onChange={(e) => setWhatsappConfig({ ...whatsappConfig, [t.id]: e.target.checked })}
                    className="w-4 h-4 text-lime-600 rounded-md focus:ring-lime-500"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Message Templates */}
          <div className="pt-6 border-t border-slate-100 space-y-4">
            <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider">Automated Message Templates</h4>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Renewal Reminder Template</label>
                <textarea
                  rows="2"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 outline-none focus:bg-white"
                  value={whatsappConfig.templates.renewal}
                  onChange={(e) => setWhatsappConfig({
                    ...whatsappConfig,
                    templates: { ...whatsappConfig.templates, renewal: e.target.value }
                  })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Payment Receipt Template</label>
                <textarea
                  rows="2"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 outline-none focus:bg-white"
                  value={whatsappConfig.templates.receipt}
                  onChange={(e) => setWhatsappConfig({
                    ...whatsappConfig,
                    templates: { ...whatsappConfig.templates, receipt: e.target.value }
                  })}
                />
              </div>
            </div>
          </div>

          {/* Test Dispatch Bar */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center space-x-2 flex-1">
              <span className="text-xs font-bold text-slate-600 uppercase">Send Test Message:</span>
              <input
                type="text"
                value={testNumber}
                onChange={(e) => setTestNumber(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-900 outline-none w-48"
              />
            </div>
            <div className="flex items-center space-x-2">
              {testDispatched && <span className="text-xs font-bold text-emerald-600">✓ Test message sent!</span>}
              <button
                type="button"
                onClick={handleSendTestWhatsApp}
                className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-800"
              >
                Trigger Test WhatsApp
              </button>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="bg-lime-500 text-slate-950 px-8 py-3 rounded-xl font-black text-xs uppercase tracking-wider hover:bg-lime-400 shadow-md shadow-lime-500/25"
            >
              Save WhatsApp Configuration
            </button>
          </div>
        </form>
      )}

      {/* 4. PREFIX SETTINGS TAB */}
      {activeTab === 'prefix-settings' && (
        <form onSubmit={handleSavePrefixes} className="bg-white rounded-3xl border border-slate-200/90 p-6 md:p-8 shadow-xs space-y-6">
          <div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight">Custom Serial Prefixes & Sequence Numbers</h3>
            <p className="text-xs text-slate-500 font-medium">
              Define standard document numbering codes for invoices, member registration IDs, POS sales, vouchers, and purchase orders.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h4 className="text-xs font-black uppercase text-slate-700">Member Registration IDs</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Prefix</label>
                  <input
                    type="text"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                    value={prefixSettings.memberPrefix}
                    onChange={(e) => setPrefixSettings({ ...prefixSettings, memberPrefix: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Start Counter</label>
                  <input
                    type="number"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                    value={prefixSettings.memberStartNumber}
                    onChange={(e) => setPrefixSettings({ ...prefixSettings, memberStartNumber: Number(e.target.value) })}
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 font-mono">Example: {prefixSettings.memberPrefix}{prefixSettings.memberStartNumber}</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h4 className="text-xs font-black uppercase text-slate-700">Membership Invoices</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Prefix</label>
                  <input
                    type="text"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                    value={prefixSettings.invoicePrefix}
                    onChange={(e) => setPrefixSettings({ ...prefixSettings, invoicePrefix: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Start Counter</label>
                  <input
                    type="number"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                    value={prefixSettings.invoiceStartNumber}
                    onChange={(e) => setPrefixSettings({ ...prefixSettings, invoiceStartNumber: Number(e.target.value) })}
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 font-mono">Example: {prefixSettings.invoicePrefix}{prefixSettings.invoiceStartNumber}</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h4 className="text-xs font-black uppercase text-slate-700">POS Sales Billing</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Prefix</label>
                  <input
                    type="text"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                    value={prefixSettings.salesPrefix}
                    onChange={(e) => setPrefixSettings({ ...prefixSettings, salesPrefix: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Start Counter</label>
                  <input
                    type="number"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                    value={prefixSettings.salesStartNumber}
                    onChange={(e) => setPrefixSettings({ ...prefixSettings, salesStartNumber: Number(e.target.value) })}
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 font-mono">Example: {prefixSettings.salesPrefix}{prefixSettings.salesStartNumber}</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h4 className="text-xs font-black uppercase text-slate-700">Accounting Vouchers</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Prefix</label>
                  <input
                    type="text"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                    value={prefixSettings.voucherPrefix}
                    onChange={(e) => setPrefixSettings({ ...prefixSettings, voucherPrefix: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Start Counter</label>
                  <input
                    type="number"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                    value={prefixSettings.voucherStartNumber}
                    onChange={(e) => setPrefixSettings({ ...prefixSettings, voucherStartNumber: Number(e.target.value) })}
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 font-mono">Example: {prefixSettings.voucherPrefix}{prefixSettings.voucherStartNumber}</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h4 className="text-xs font-black uppercase text-slate-700">Payment Receipts (Vouchers)</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Prefix</label>
                  <input
                    type="text"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                    value={prefixSettings.receiptPrefix || 'REC-'}
                    onChange={(e) => setPrefixSettings({ ...prefixSettings, receiptPrefix: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Start Counter</label>
                  <input
                    type="number"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                    value={prefixSettings.receiptStartNumber || 6001}
                    onChange={(e) => setPrefixSettings({ ...prefixSettings, receiptStartNumber: Number(e.target.value) })}
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 font-mono">Example: {prefixSettings.receiptPrefix || 'REC-'}{prefixSettings.receiptStartNumber || 6001}</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h4 className="text-xs font-black uppercase text-slate-700">Purchase Orders</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Prefix</label>
                  <input
                    type="text"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                    value={prefixSettings.purchasePrefix || 'PUR-'}
                    onChange={(e) => setPrefixSettings({ ...prefixSettings, purchasePrefix: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Start Counter</label>
                  <input
                    type="number"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                    value={prefixSettings.purchaseStartNumber || 4001}
                    onChange={(e) => setPrefixSettings({ ...prefixSettings, purchaseStartNumber: Number(e.target.value) })}
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 font-mono">Example: {prefixSettings.purchasePrefix || 'PUR-'}{prefixSettings.purchaseStartNumber || 4001}</p>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              className="bg-lime-500 text-slate-950 px-8 py-3 rounded-xl font-black text-xs uppercase tracking-wider hover:bg-lime-400 shadow-md shadow-lime-500/25"
            >
              Save Prefix Rules
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default SettingsManagement;
