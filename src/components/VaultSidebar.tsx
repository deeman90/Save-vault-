import { Check, Folder, FolderPlus, Layers, Pencil, Trash2 } from 'lucide-react';
import type { ExperienceMode, ProductTier, VaultFile, VaultFolder } from '../types';

interface VaultSidebarProps {
  folders: VaultFolder[];
  files: VaultFile[];
  selectedFolderId: string;
  onSelectFolder: (folderId: string) => void;
  mode: ExperienceMode;
  products: ProductTier[];
  activeProductIds: string[];
  onToggleProductPass: (productId: string) => void;
  onNewFolder: () => void;
  onEditFolder: (folder: VaultFolder) => void;
  onDeleteFolder: (folder: VaultFolder) => void;
}

export function VaultSidebar({
  folders,
  files,
  selectedFolderId,
  onSelectFolder,
  mode,
  products,
  activeProductIds,
  onToggleProductPass,
  onNewFolder,
  onEditFolder,
  onDeleteFolder,
}: VaultSidebarProps) {
  return (
    <aside className="w-full lg:w-64 shrink-0 flex flex-col gap-6">
      <div className="bg-white dark:bg-[#14161A] border border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Folders
          </h2>
          <button
            type="button"
            onClick={onNewFolder}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Folder</span>
          </button>
        </div>

        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => onSelectFolder('all')}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm rounded-lg transition-colors cursor-pointer ${
                selectedFolderId === 'all'
                  ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950 font-medium'
                  : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">All Deliverables</span>
              </span>
              <span className="font-mono text-xs tabular-nums opacity-75 shrink-0">
                {files.length}
              </span>
            </button>
          </li>

          {folders.map((folder) => {
            const count = files.filter((f) => f.folderId === folder.id).length;
            const isSelected = selectedFolderId === folder.id;
            return (
              <li key={folder.id} className="group flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onSelectFolder(folder.id)}
                  className={`flex-1 min-w-0 flex items-center justify-between gap-2 px-3 py-2 text-sm rounded-lg transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950 font-medium'
                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Folder className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{folder.name}</span>
                  </span>
                  <span className="font-mono text-xs tabular-nums opacity-75 shrink-0">
                    {count}
                  </span>
                </button>

                {mode === 'admin' && (
                  <div className="flex items-center shrink-0 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => onEditFolder(folder)}
                      aria-label={`Rename ${folder.name}`}
                      className="p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 rounded-md cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    {folders.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteFolder(folder)}
                        aria-label={`Delete ${folder.name}`}
                        className="p-1.5 text-zinc-400 hover:text-red-600 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="bg-white dark:bg-[#14161A] border border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
        <h2 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {mode === 'member' ? 'Active Whop Passes' : 'Linked Product Tiers'}
        </h2>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          {mode === 'member'
            ? 'Toggle passes below to preview how gated files unlock for buyers.'
            : 'Passes attached to files control buyer download and preview rights.'}
        </p>

        <div className="mt-3 space-y-2">
          {products.map((product) => {
            const isActive = product.isDefaultFree || activeProductIds.includes(product.id);
            const linkedCount = files.filter((f) =>
              product.isDefaultFree
                ? f.requiredProductIds.length === 0
                : f.requiredProductIds.includes(product.id),
            ).length;

            if (mode === 'admin') {
              return (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-2 py-2 border-t border-zinc-100 dark:border-zinc-800/80 first:border-t-0"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                      {product.name}
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                      {product.priceLabel} · {linkedCount} files
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <button
                key={product.id}
                type="button"
                disabled={product.isDefaultFree}
                onClick={() => onToggleProductPass(product.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg border text-left transition-colors ${
                  product.isDefaultFree ? 'cursor-default' : 'cursor-pointer'
                } ${
                  isActive
                    ? 'border-[#FF542E]/40 bg-[#FF542E]/[0.06] text-zinc-950 dark:text-zinc-50'
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium truncate">{product.name}</div>
                  <div className="text-[11px] opacity-75 font-mono tabular-nums">
                    {product.priceLabel} · {product.billingCycle}
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded flex items-center justify-center shrink-0 border ${
                    isActive
                      ? 'bg-[#FF542E] border-[#FF542E] text-white'
                      : 'border-zinc-300 dark:border-zinc-700'
                  }`}
                >
                  {isActive && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
