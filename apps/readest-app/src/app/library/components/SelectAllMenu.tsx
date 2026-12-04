import clsx from 'clsx';
import React, { useMemo } from 'react';

import Menu from '@/components/Menu';
import MenuItem from '@/components/MenuItem';
import { useTranslation } from '@/hooks/useTranslation';
import { useLibraryStore } from '@/store/libraryStore';
import type { ReadingStatus, SelectAllScope, SelectFacet } from '@/types/book';
import { stubTranslation } from '@/utils/misc';
import { getSelectFacetValues, READING_STATUS_LABELS } from '../utils/libraryUtils';

const FACETS: { facet: SelectFacet; label: string }[] = [
  { facet: 'tag', label: stubTranslation('By tag') },
  { facet: 'status', label: stubTranslation('By reading status') },
  { facet: 'format', label: stubTranslation('By format') },
  { facet: 'author', label: stubTranslation('By author') },
];

interface SelectAllMenuProps {
  onSelectAll: (scope: SelectAllScope) => void;
  onDeselectAll: () => void;
  menuClassName?: string;
  setIsDropdownOpen?: (isOpen: boolean) => void;
}

const SelectAllMenu: React.FC<SelectAllMenuProps> = ({
  onSelectAll,
  onDeselectAll,
  menuClassName,
  setIsDropdownOpen,
}) => {
  const _ = useTranslation();
  const { library } = useLibraryStore();

  const facets = useMemo(() => {
    const books = library.filter((book) => !book.deletedAt);
    return FACETS.map(({ facet, label }) => {
      const counts = new Map<string, number>();
      for (const book of books) {
        for (const value of new Set(getSelectFacetValues(book, facet))) {
          counts.set(value, (counts.get(value) ?? 0) + 1);
        }
      }
      const values = [...counts].sort(([a], [b]) => a.localeCompare(b));
      return { facet, label, values };
    });
  }, [library]);

  const select = (scope: SelectAllScope) => {
    onSelectAll(scope);
    setIsDropdownOpen?.(false);
  };

  return (
    <Menu
      className={clsx(
        'dropdown-content bg-base-100 rounded-box relative! z-[1] mt-3 w-64 p-2 shadow-sm',
        menuClassName,
      )}
      onCancel={() => setIsDropdownOpen?.(false)}
    >
      <MenuItem
        noIcon
        label={_('All books in library')}
        onClick={() => select({ type: 'library' })}
      />
      <MenuItem
        noIcon
        label={_('All books in this shelf/group')}
        onClick={() => select({ type: 'current' })}
      />
      <hr aria-hidden='true' className='border-base-200 my-1' />
      {facets.map(({ facet, label, values }) => (
        <MenuItem key={facet} noIcon label={_(label)} disabled={values.length === 0}>
          {values.length > 0 ? (
            <ul className='max-h-60 overflow-y-auto'>
              {values.map(([value, count]) => {
                const name =
                  facet === 'status' ? _(READING_STATUS_LABELS[value as ReadingStatus]) : value;
                return (
                  <li key={value}>
                    <MenuItem
                      noIcon
                      label={`${name} (${count})`}
                      onClick={() => select({ type: 'facet', facet, value })}
                    />
                  </li>
                );
              })}
            </ul>
          ) : undefined}
        </MenuItem>
      ))}
      <hr aria-hidden='true' className='border-base-200 my-1' />
      <MenuItem
        noIcon
        label={_('Deselect all')}
        onClick={() => {
          onDeselectAll();
          setIsDropdownOpen?.(false);
        }}
      />
    </Menu>
  );
};

export default SelectAllMenu;
