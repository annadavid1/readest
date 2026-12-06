// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import SelectAllMenu from '@/app/library/components/SelectAllMenu';
import { useLibraryStore } from '@/store/libraryStore';

vi.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => (key: string) => key,
}));

vi.mock('@/hooks/useResponsiveSize', () => ({
  useResponsiveSize: (size: number) => size,
}));

vi.mock('@/context/EnvContext', () => ({
  useEnv: () => ({ appService: null }),
}));

describe('SelectAllMenu', () => {
  beforeEach(() => {
    useLibraryStore.setState({
      selectTargets: {
        shelves: [{ id: 'default', name: 'Main shelf' }],
        groups: [{ id: 'g1', shelfId: 'default', name: 'Dune' }],
      },
    });
  });
  afterEach(cleanup);

  it.each([
    ['Main shelf', { type: 'shelf', shelfId: 'default' }],
    ['Dune', { type: 'group', groupId: 'g1', shelfId: 'default' }],
  ])('requests the scope for %s', (label, scope) => {
    const onSelectAll = vi.fn();
    render(<SelectAllMenu onSelectAll={onSelectAll} onDeselectAll={vi.fn()} />);
    fireEvent.click(screen.getByRole('menuitem', { name: label }));
    expect(onSelectAll).toHaveBeenCalledWith(scope);
  });

  it('offers nothing but shelves, groups and deselect', () => {
    render(<SelectAllMenu onSelectAll={vi.fn()} onDeselectAll={vi.fn()} />);
    expect(screen.queryByText(/All books|By tag|By reading status|By format|By author/)).toBeNull();
  });

  it('can deselect from the same menu', () => {
    const onDeselectAll = vi.fn();
    render(<SelectAllMenu onSelectAll={vi.fn()} onDeselectAll={onDeselectAll} />);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Deselect all' }));
    expect(onDeselectAll).toHaveBeenCalledOnce();
  });
});
