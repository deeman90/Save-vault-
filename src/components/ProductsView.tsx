import { useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Share2, Trash2 } from 'lucide-react';
import type {
  ExperienceMode,
  HubSettings,
  ProductTier,
  VaultFile,
  WorkspaceTab,
} from '../types';
import { COVER_OPTIONS, formatBytes } from '../utils/format';

interface ProductsViewProps {
  settings: HubSettings;
  products: ProductTier[];
  files: VaultFile[];
  mode: ExperienceMode;
  activeProductIds: string[];
  onToggleProductPass: (productId: string) => void;
  onUnlockProduct: (productId: string) => Promise<void>;
  onShareProduct: (product: ProductTier) => void;
  onNavigateTab: (tab: WorkspaceTab) => void;
  onOpenHowToUse: () => void;
  onRefresh: () => Promise<void>;
}

export function ProductsView({
  settings,
  products,
  files,
  mode,
  activeProductIds,
  onToggleProductPass,
  onUnlockProduct,
  onShareProduct,
  onNavigateTab,
  onOpenHowToUse,
  onRefresh,
}: ProductsViewProps) {
  const [addMode, setAddMode] = useState(false);
  const [activatingTrial, setActivatingTrial] = useState(false);
  const [managingProductId, setManagingProductId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [priceAmount, setPriceAmount] = useState('19');
  const [billingCycle, setBillingCycle] = useState('one-time');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState(COVER_OPTIONS[0].url);
  const [attachedFileIds, setAttachedFileIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const handleToggleGetStarted = async (hide: boolean) => {
    await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hideGetStarted: hide }),
    });
    await onRefresh();
  };

  const handleStartTrial = async () => {
    setActivatingTrial(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trialActivated: true }),
      });
      if (res.ok) {
        await onRefresh();
      }
    } finally {
      setActivatingTrial(false);
    }
  };

  const toggleAttachedFile = (fileId: string) => {
    setAttachedFileIds((prev) =>
      prev.includes(fileId) ? prev.filter((id) => id !== fileId) : [...prev, fileId],
    );
  };

  const handleCreateProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const normalizedPrice = priceAmount.trim().startsWith('$')
        ? priceAmount.trim()
        : `$${priceAmount.trim() || '0'}`;
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          priceLabel: normalizedPrice,
          billingCycle,
          description,
          coverUrl,
          attachedFileIds,
        }),
      });
      if (res.ok) {
        setName('');
        setPriceAmount('19');
        setBillingCycle('one-time');
        setDescription('');
        setAttachedFileIds([]);
        setAddMode(false);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (product: ProductTier) => {
    const res = await fetch(`/api/products/${product.id}`, { method: 'DELETE' });
    if (res.ok) await onRefresh();
  };

  const toggleFileForProduct = async (file: VaultFile, productId: string) => {
    const has = file.requiredProductIds.includes(productId);
    const updated = has
      ? file.requiredProductIds.filter((id) => id !== productId)
      : [...file.requiredProductIds, productId];
    await fetch(`/api/files/${file.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requiredProductIds: updated }),
    });
    await onRefresh();
  };

  if (addMode) {
    return (
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              Add New Product
            </h1>
            <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
              Create a new digital product
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddMode(false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#1E3A8A] hover:bg-[#1D4ED8] rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Products</span>
          </button>
        </div>

        {!settings.trialActivated ? (
          <div className="max-w-2xl mx-auto space-y-6 py-2">
            <div className="text-center space-y-2.5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 text-balance">
                Sell your files inside Whop and anywhere outside it
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed">
                Free for 15 days, then $10/month (just $0.33 a day), whether you sell $100 or
                $1,000,000. No cut of your sales, ever.
              </p>
            </div>

            <div className="bg-white dark:bg-[#14161A] border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-5">
              <div className="border border-emerald-500/40 bg-emerald-500/10 rounded-xl px-4 py-3.5 text-center">
                <div className="font-display text-base font-bold text-emerald-600 dark:text-emerald-400">
                  First 15 days free
                </div>
                <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-300">
                  No charge today. Cancel anytime during the trial.
                </p>
              </div>

              <div className="border border-zinc-200 dark:border-zinc-700 rounded-xl p-4 flex items-center justify-between gap-4 bg-zinc-50/70 dark:bg-zinc-900/50">
                <div>
                  <div className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                    Monthly plan
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    $10 billed monthly after trial
                  </div>
                </div>
                <div className="bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3.5 py-2 flex items-center gap-1.5 shrink-0">
                  <span className="font-mono text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                    $0
                  </span>
                  <div className="flex flex-col leading-none text-left">
                    <span className="font-mono text-xs font-semibold tabular-nums text-zinc-950 dark:text-zinc-50">
                      33
                    </span>
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      per day
                    </span>
                  </div>
                </div>
              </div>

              <ul className="space-y-2.5 text-sm text-zinc-700 dark:text-zinc-200">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                  <span>Any file, any price: ebooks, templates, presets, courses</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                  <span>Sell outside Whop with one link, no Whop account needed</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                  <span>Instant download for buyers after payment</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                  <span>No cut of your sales, ever</span>
                </li>
              </ul>

              <div className="space-y-2 text-center">
                <button
                  type="button"
                  disabled={activatingTrial}
                  onClick={handleStartTrial}
                  className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-xl cursor-pointer transition-colors"
                >
                  {activatingTrial ? 'Activating 15-day trial...' : 'Start 15-day free trial'}
                </button>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Cancel before day 15 and you won&apos;t be charged. Billed monthly through Whop.
                </p>
              </div>
            </div>

            <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
              Creators have made 1,200+ sales and nearly $30,000 with Save Vault
            </p>

            <div className="bg-white dark:bg-[#14161A] border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-center text-zinc-950 dark:text-zinc-50">
                Sell more. Still $10.
              </h3>
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800 text-sm">
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                    You sell $100
                  </span>
                  <span className="font-medium text-zinc-950 dark:text-zinc-100 font-mono tabular-nums">
                    Save Vault costs $10
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                    You sell $10,000
                  </span>
                  <span className="font-medium text-zinc-950 dark:text-zinc-100 font-mono tabular-nums">
                    Save Vault costs $10
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                    You sell $1,000,000
                  </span>
                  <span className="font-medium text-zinc-950 dark:text-zinc-100 font-mono tabular-nums">
                    Save Vault costs $10
                  </span>
                </div>
              </div>
              <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
                Whop&apos;s standard payment fees apply.
              </p>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleCreateProduct}
            className="max-w-2xl mx-auto bg-white dark:bg-[#14161A] border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-5"
          >
            <div>
              <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Digital Product Details
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Set a title, price, cover photo, and choose which vault files buyers unlock.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Product Title
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Creator Notion & Figma Kit"
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Price (USD)
                </label>
                <input
                  type="text"
                  required
                  value={priceAmount}
                  onChange={(e) => setPriceAmount(e.target.value)}
                  placeholder="19"
                  className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Billing Cadence
                </label>
                <select
                  value={billingCycle}
                  onChange={(e) => setBillingCycle(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  <option value="one-time">One-time purchase</option>
                  <option value="per month">Monthly subscription</option>
                  <option value="per year">Annual subscription</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Cover Photo
                </label>
                <select
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {COVER_OPTIONS.map((opt) => (
                    <option key={opt.url} value={opt.url}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Product Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what customers receive immediately after checkout..."
                className="w-full px-3 py-2 text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Attach Vault Deliverables
              </span>
              <div className="max-h-44 overflow-y-auto border border-zinc-200 dark:border-zinc-800 rounded-lg divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {files.map((file) => {
                  const checked = attachedFileIds.includes(file.id);
                  return (
                    <label
                      key={file.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-xs cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAttachedFile(file.id)}
                          className="accent-[#2563EB]"
                        />
                        <span className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                          {file.name}
                        </span>
                      </span>
                      <span className="font-mono tabular-nums text-zinc-400 shrink-0">
                        {formatBytes(file.sizeBytes)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setAddMode(false)}
                className="px-4 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg cursor-pointer transition-colors"
              >
                {saving ? 'Publishing...' : 'Publish Product'}
              </button>
            </div>
          </form>
        )}
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-3">
        <div className="flex items-center gap-6 text-sm">
          <button
            type="button"
            onClick={() => onNavigateTab('products')}
            className="relative py-1.5 font-medium text-zinc-950 dark:text-zinc-50 cursor-pointer whitespace-nowrap"
          >
            Products
            <span className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-zinc-950 dark:bg-zinc-50" />
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('orders')}
            className="py-1.5 font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 cursor-pointer whitespace-nowrap"
          >
            Orders &amp; Sales
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('settings')}
            className="py-1.5 font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 cursor-pointer whitespace-nowrap"
          >
            Settings
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenHowToUse}
          className="text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 cursor-pointer whitespace-nowrap shrink-0"
        >
          How to use
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 text-balance">
            Your Products
          </h1>
          <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
            Manage your digital products
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {settings.hideGetStarted && (
            <button
              type="button"
              onClick={() => handleToggleGetStarted(false)}
              className="text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer whitespace-nowrap"
            >
              Show guide
            </button>
          )}
          <button
            type="button"
            onClick={() => setAddMode(true)}
            className="inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            Add product
          </button>
        </div>
      </div>

      {!settings.hideGetStarted && (
        <div className="bg-white dark:bg-[#14161A] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
              Get started
            </h2>
            <button
              type="button"
              onClick={() => handleToggleGetStarted(true)}
              className="text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
            >
              Hide
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs font-mono font-semibold flex items-center justify-center shrink-0 text-zinc-700 dark:text-zinc-300 mt-0.5">
                  1
                </span>
                <div>
                  <div className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                    Add your first product
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Upload a file, set a price and add a cover photo.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAddMode(true)}
                className="inline-flex items-center px-3.5 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center transition-colors"
              >
                Add product
              </button>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs font-mono font-semibold flex items-center justify-center shrink-0 text-zinc-700 dark:text-zinc-300 mt-0.5">
                2
              </span>
              <div>
                <div className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  Share your checkout link
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Click Share on a product. Buyers don&apos;t need a Whop account: they pay and get
                  an instant download.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs font-mono font-semibold flex items-center justify-center shrink-0 text-zinc-700 dark:text-zinc-300 mt-0.5">
                3
              </span>
              <div>
                <div className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  Get your first sale
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Post the link on Instagram, in emails or on your website. Members can also buy
                  from your store in Whop.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {products.map((product) => {
          const linkedFiles = files.filter((f) =>
            product.isDefaultFree
              ? f.requiredProductIds.length === 0
              : f.requiredProductIds.includes(product.id),
          );
          const totalBytes = linkedFiles.reduce((acc, f) => acc + f.sizeBytes, 0);
          const memberHasAccess =
            product.isDefaultFree || activeProductIds.includes(product.id);
          const isManaging = managingProductId === product.id;

          return (
            <div
              key={product.id}
              className="bg-white dark:bg-[#14161A] border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] w-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden border-b border-zinc-200 dark:border-zinc-800">
                  <img
                    src={product.coverUrl || COVER_OPTIONS[0].url}
                    alt={`${product.name} cover`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                        {product.name}
                      </h2>
                      <div className="mt-1 flex items-baseline gap-1.5">
                        <span className="font-mono text-2xl font-semibold tabular-nums text-zinc-950 dark:text-zinc-50">
                          {product.priceLabel}
                        </span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                          {product.billingCycle}
                        </span>
                      </div>
                    </div>
                    {mode === 'admin' && !product.isDefaultFree && (
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product)}
                        aria-label={`Delete ${product.name}`}
                        className="p-1.5 text-zinc-400 hover:text-red-600 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <p className="mt-2.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {product.description}
                  </p>

                  <dl className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <dt className="text-zinc-500 dark:text-zinc-400">Files</dt>
                      <dd className="mt-0.5 font-mono font-medium tabular-nums text-zinc-950 dark:text-zinc-100">
                        {linkedFiles.length}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500 dark:text-zinc-400">Size</dt>
                      <dd className="mt-0.5 font-mono font-medium tabular-nums text-zinc-950 dark:text-zinc-100">
                        {formatBytes(totalBytes)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500 dark:text-zinc-400">Members</dt>
                      <dd className="mt-0.5 font-mono font-medium tabular-nums text-zinc-950 dark:text-zinc-100">
                        {product.memberCount.toLocaleString()}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="px-5 pb-5 space-y-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onShareProduct(product)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-800 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Share</span>
                  </button>

                  {mode === 'member' ? (
                    product.isDefaultFree ? (
                      <div className="flex-1 py-2 text-center text-xs font-medium text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 rounded-lg">
                        Included Free
                      </div>
                    ) : memberHasAccess ? (
                      <button
                        type="button"
                        onClick={() => onToggleProductPass(product.id)}
                        className="flex-1 py-2 text-xs font-medium text-zinc-800 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg transition-colors cursor-pointer"
                      >
                        Active Pass
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onUnlockProduct(product.id)}
                        className="flex-1 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
                      >
                        Unlock ({product.priceLabel})
                      </button>
                    )
                  ) : !product.isDefaultFree ? (
                    <button
                      type="button"
                      onClick={() => setManagingProductId(isManaging ? null : product.id)}
                      className="flex-1 py-2 text-xs font-medium text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                    >
                      {isManaging ? 'Done' : 'Assign Files'}
                    </button>
                  ) : (
                    <div className="flex-1 py-2 text-center text-xs font-medium text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 rounded-lg">
                      Default Free Tier
                    </div>
                  )}
                </div>

                {mode === 'admin' && isManaging && !product.isDefaultFree && (
                  <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-1.5 max-h-40 overflow-y-auto">
                    {files.map((file) => {
                      const assigned = file.requiredProductIds.includes(product.id);
                      return (
                        <label
                          key={file.id}
                          className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 py-1 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={assigned}
                            onChange={() => toggleFileForProduct(file, product.id)}
                            className="accent-[#2563EB]"
                          />
                          <span className="truncate">{file.name}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
