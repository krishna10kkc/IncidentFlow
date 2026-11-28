import React, { useState } from 'react';
import { AlertTriangle, CheckCircle, ExternalLink, RefreshCw, Server, X } from 'lucide-react';
import { isApiConfigured, isLocalhost, getEffectiveApiUrl, setApiUrlOverride, clearApiUrlOverride } from '../services/api';

export const ApiConfigBanner = () => {
  const [showOverrideInput, setShowOverrideInput] = useState(false);
  const [customUrl, setCustomUrl] = useState('');
  const configured = isApiConfigured();
  const currentUrl = getEffectiveApiUrl();
  const hasOverride = typeof window !== 'undefined' && Boolean(localStorage.getItem('incidentflow_api_override'));

  if (configured && !hasOverride) {
    return null;
  }

  const handleApplyOverride = (e) => {
    e.preventDefault();
    if (!customUrl.trim()) return;
    setApiUrlOverride(customUrl.trim());
  };

  return (
    <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50/95 p-4 text-amber-900 shadow-sm backdrop-blur-sm">
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0 mt-0.5">
          {hasOverride ? (
            <Server className="h-5 w-5 text-indigo-600" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-amber-600" />
          )}
        </div>
        <div className="flex-1 text-xs">
          {hasOverride ? (
            <div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-indigo-900">Custom Backend Connected</span>
                <button
                  onClick={clearApiUrlOverride}
                  className="inline-flex items-center text-[11px] font-semibold text-rose-600 hover:text-rose-800"
                >
                  <X className="w-3 h-3 mr-0.5" />
                  Reset to default
                </button>
              </div>
              <p className="mt-1 text-slate-700 font-mono text-[11px] break-all bg-white/80 p-1.5 rounded border border-indigo-200">
                {currentUrl}
              </p>
            </div>
          ) : (
            <div>
              <h4 className="font-bold text-amber-900 text-xs">
                Backend API URL Not Configured on Vercel
              </h4>
              <p className="mt-1 text-amber-800 leading-relaxed text-[11px]">
                Your Vercel deployment is missing the <code className="bg-amber-200/60 px-1 py-0.5 rounded font-mono font-semibold">VITE_API_BASE_URL</code> environment variable. All requests are currently falling back to <code className="bg-amber-200/60 px-1 py-0.5 rounded font-mono">/api</code> on Vercel, which causes registration and login to fail.
              </p>

              <div className="mt-2.5 rounded-lg border border-amber-200 bg-white/80 p-2.5 text-[11px] text-slate-800">
                <span className="font-semibold block text-slate-900">Fix permanently in Vercel:</span>
                <span className="text-slate-600 block mt-0.5">
                  1. Go to your <strong>Vercel Dashboard &gt; Project Settings &gt; Environment Variables</strong>
                </span>
                <span className="text-slate-600 block mt-0.5">
                  2. Add: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-indigo-700 font-bold">VITE_API_BASE_URL</code> with your Render URL (e.g. <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-indigo-700">https://your-service.onrender.com/api</code>)
                </span>
                <span className="text-slate-600 block mt-0.5">
                  3. Go to <strong>Deployments &gt; Redeploy</strong> to bake the variable into the build.
                </span>
              </div>

              {!showOverrideInput ? (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setShowOverrideInput(true)}
                    className="inline-flex items-center text-[11px] font-bold text-indigo-600 hover:text-indigo-800 underline"
                  >
                    <Server className="w-3.5 h-3.5 mr-1" />
                    Or connect your Render backend right now for this session &rarr;
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyOverride} className="mt-3 space-y-2">
                  <label className="block text-[11px] font-semibold text-slate-700">
                    Paste your Render backend URL:
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="url"
                      value={customUrl}
                      onChange={(e) => setCustomUrl(e.target.value)}
                      placeholder="https://incidentflow-api.onrender.com/api"
                      required
                      className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      Connect
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowOverrideInput(false)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApiConfigBanner;
