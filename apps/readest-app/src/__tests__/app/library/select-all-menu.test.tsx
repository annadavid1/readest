// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import SelectAllMenu from '@/app/library/components/SelectAllMenu';
import { useLibraryStore } from '@/store/libraryStore';
import type { Book } from '@/types/book';

vi.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => (key: string) => key,
}));

vi.mock('@/hooks/useResponsiveSize', () => ({
  useResponsiveSize: (size: number) => size,
}));

vi.mock('@/context/EnvContext', () => ({
  useEnv: () => ({ appService: null }),
}));

const book = (hash: string, extra: Partial<Book>): Book => ({
  hash,
  title: hash,
  author: 'Writer',
  format: 'EPUB',
  createdAt: 1,
  updatedAt: 1,
  ...extra,
});

describe('SelectAllMenu', () => {
  beforeEach(() => {
    useLibraryStore.setState({
      selectTargets: {
        shelves: [{ id: 'default', name: 'Main shelf' }],
        groups: [{ id: 'g1', shelfId: 'default', name: 'Dune' }],
      },
      library: [
        book('a', { tags: ['sci-fi'] }),
        book('b', { format: 'PDF', readingStatus: 'finished' }),
        book('c', { tags: ['gone'], deletedAt: 1 }),
      ],
    });
  });
  afterEach(cleanup);

  it.each([
    ['sci-fi', 'tag', 'sci-fi'],
    ['Finished', 'status', 'finished'],
    ['PDF', 'format', 'PDF'],
    ['Writer', 'author', 'Writer'],
  ])('requests the books matching %s', (label, facet, value) => {
    const onSelectAll = vi.fn();
    render(<SelectAllMenu onSelectAll={onSelectAll} onDeselectAll={vi.fn()} />);
    fireEvent.click(screen.getByRole('menuitem', { name: new RegExp(`^${label}`) }));
    expect(onSelectAll).toHaveBeenCalledWith({ type: 'facet', facet, value });
  });

  it.each([
    ['All books in view', { type: 'library' }],
    ['Main shelf', { type: 'shelf', shelfId: 'default' }],
    ['Dune', { type: 'group', groupId: 'g1', shelfId: 'default' }],
  ])('requests the scope for %s', (label, scope) => {
    const onSelectAll = vi.fn();
    render(<SelectAllMenu onSelectAll={onSelectAll} onDeselectAll={vi.fn()} />);
    fireEvent.click(screen.getByRole('menuitem', { name: label }));
    expect(onSelectAll).toHaveBeenCalledWith(scope);
  });

  it('does not offer values that only deleted books have', () => {
    render(<SelectAllMenu onSelectAll={vi.fn()} onDeselectAll={vi.fn()} />);
    expect(screen.queryByText('gone')).toBeNull();
  });

  it('can deselect from the same menu', () => {
    const onDeselectAll = vi.fn();
    render(<SelectAllMenu onSelectAll={vi.fn()} onDeselectAll={onDeselectAll} />);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Deselect all' }));
    expect(onDeselectAll).toHaveBeenCalledOnce();
  });
});
