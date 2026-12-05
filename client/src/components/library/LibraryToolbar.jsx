import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, LayoutGrid, List, Search, X } from 'lucide-react';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

/**
 * Search bar (⌘K), file-type filter, sort control, List/Grid toggle, and active filter chips.
 */
export default function LibraryToolbar({
  searchQuery,
  onSearchChange,
  searchInputRef,
  fileTypeFilter,
  onFileTypeChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  counts,
  activeFilterChips = [],
  onResetFilters,
  hideViewControls = false,
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Search Input with ⌘K shortcut */}
        <div className="relative min-w-[220px] flex-1 sm:max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search files and conversations..."
            aria-label="Search files and conversations"
            className="min-h-[40px] w-full rounded-[8px] border border-outline bg-surface-container py-2 pl-10 pr-16 font-body text-[13.5px] text-on-surface placeholder:text-on-surface-variant/80 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-[6px] border border-outline bg-surface-container-low px-1.5 py-0.5 font-mono text-[11px] text-on-surface-variant sm:inline-block">
              ⌘K
            </kbd>
          )}
        </div>

        {/* Filter, Sort & View Controls */}
        {!hideViewControls && (
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <select
                value={fileTypeFilter}
                onChange={(event) => onFileTypeChange(event.target.value)}
                aria-label="Filter by file type"
                className="min-h-[40px] w-full appearance-none rounded-[8px] border border-outline bg-surface-container-low py-2 pl-3.5 pr-9 font-label text-[13.5px] font-medium text-on-surface focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent cursor-pointer"
              >
                <option value="all">All types ({counts.all})</option>
                <option value="pdf">PDF documents ({counts.pdf})</option>
                <option value="docx">Word documents ({counts.docx})</option>
                <option value="img">Images ({counts.img})</option>
                <option value="txt">Text files ({counts.txt})</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
                aria-hidden="true"
              />
            </div>

            <div className="relative flex-1 sm:flex-initial">
              <select
                value={sortBy}
                onChange={(event) => onSortChange(event.target.value)}
                aria-label="Sort files"
                className="min-h-[40px] w-full appearance-none rounded-[8px] border border-outline bg-surface-container-low py-2 pl-3.5 pr-9 font-label text-[13.5px] font-medium text-on-surface focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent cursor-pointer"
              >
                <option value="newest">Sort: Newest uploads</option>
                <option value="oldest">Sort: Oldest uploads</option>
                <option value="az">File name A–Z</option>
                <option value="za">File name Z–A</option>
                <option value="size">File size</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
                aria-hidden="true"
              />
            </div>

            {/* List / Grid View Mode Switcher */}
            <div
              role="group"
              aria-label="View mode"
              className="hidden sm:inline-flex items-center rounded-[8px] border border-outline bg-surface-container-low p-0.5"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'list'}
                onClick={() => onViewModeChange('list')}
                className={`relative inline-flex min-h-[34px] items-center gap-1.5 rounded-[6px] px-3 font-label text-[12px] font-medium transition-colors duration-150 cursor-pointer ${
                  viewMode === 'list' ? 'text-on-surface' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {viewMode === 'list' && (
                  <motion.span
                    layoutId="library-view-mode-pill"
                    transition={{
                      duration: prefersReducedMotion ? 0.01 : 0.18,
                      ease: EDITORIAL_EASE,
                    }}
                    className="absolute inset-0 rounded-[6px] bg-surface-container-high"
                  />
                )}
                <List className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                <span className="relative z-10">List</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'grid'}
                onClick={() => onViewModeChange('grid')}
                className={`relative inline-flex min-h-[34px] items-center gap-1.5 rounded-[6px] px-3 font-label text-[12px] font-medium transition-colors duration-150 cursor-pointer ${
                  viewMode === 'grid' ? 'text-on-surface' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {viewMode === 'grid' && (
                  <motion.span
                    layoutId="library-view-mode-pill"
                    transition={{
                      duration: prefersReducedMotion ? 0.01 : 0.18,
                      ease: EDITORIAL_EASE,
                    }}
                    className="absolute inset-0 rounded-[6px] bg-surface-container-high"
                  />
                )}
                <LayoutGrid className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                <span className="relative z-10">Grid</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Active Filter Chips Row */}
      {activeFilterChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {activeFilterChips.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex items-center gap-1.5 rounded-full border border-outline bg-accent-container/60 px-3 py-1 font-label text-[12px] font-medium text-accent"
            >
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={chip.onRemove}
                aria-label={`Remove ${chip.label}`}
                className="inline-flex h-4 w-4 items-center justify-center rounded-full hover:bg-surface-container-high hover:text-on-surface cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={onResetFilters}
            className="ml-1 font-label text-[12px] font-medium text-on-surface-variant hover:text-on-surface cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
