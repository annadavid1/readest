import clsx from 'clsx';
import React from 'react';

import Menu from '@/components/Menu';
import MenuItem from '@/components/MenuItem';
import { useTranslation } from '@/hooks/useTranslation';
import { useLibraryStore } from '@/store/libraryStore';
import type { SelectAllScope } from '@/types/book';
import { stubTranslation } from '@/utils/misc';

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
  const { selectTargets } = useLibraryStore();

  const targets: {
    label: string;
    items: { key: string; name: string; scope: SelectAllScope }[];
  }[] = [
    {
      label: stubTranslation('By shelf'),
      items: selectTargets.shelves.map(({ id, name }) => ({
        key: id,
        name,
        scope: { type: 'shelf', shelfId: id },
      })),
    },
    {
      label: stubTranslation('By group'),
      items: selectTargets.groups.map(({ id, shelfId, name }) => ({
        key: `${shelfId}:${id}`,
        name,
        scope: { type: 'group', groupId: id, shelfId },
      })),
    },
  ];

  const select = (scope: SelectAllScope) => {
    onSelectAll(scope);
    setIsDropdownOpen?.(false);
  };

  return (
    <Menu
      className={clsx('dropdown-content no-triangle z-20 mt-2 w-64 shadow-2xl', menuClassName)}
      onCancel={() => setIsDropdownOpen?.(false)}
    >
      {targets.map(({ label, items }) => (
        <MenuItem key={label} noIcon label={_(label)} disabled={items.length === 0}>
          {items.length > 0 ? (
            <ul className='max-h-60 overflow-y-auto'>
              {items.map(({ key, name, scope }) => (
                <li key={key}>
                  <MenuItem noIcon label={name} onClick={() => select(scope)} />
                </li>
              ))}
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
