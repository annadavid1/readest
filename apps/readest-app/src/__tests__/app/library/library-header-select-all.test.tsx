// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import LibraryHeader from '@/app/library/components/LibraryHeader';
import { DropdownProvider } from '@/context/DropdownContext';
import { useLibraryStore } from '@/store/libraryStore';
import type { Book } from '@/types/book';

vi.mock('@/context/EnvContext', () => ({
  useEnv: () => ({ appService: null }),
}));

vi.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => (key: string) => key,
}));

vi.mock('@/hooks/useTrafficLight', () => ({
  useTrafficLight: () => ({ isTrafficLightVisible: false }),
}));

vi.mock('@/hooks/useResponsiveSize', () => ({
  useResponsiveSize: (size: number) => size,
}));

vi.mock('@/hooks/useShortcuts', () => ({ default: () => {} }));

vi.mock('@/app/library/components/SettingsMenu', () => ({ default: () => null }));
vi.mock('@/app/library/components/ImportMenu', () => ({ default: () => null }));
vi.mock('@/app/library/components/LibrarySearchOptionsMenu', () => ({ default: () => null }));
vi.mock('@/app/library/components/ViewMenu', () => ({ default: () => null }));

const books = ['a', 'b'].map((hash) => ({ hash }) as Book);

const renderHeader = () => {
  const onSelectAll = vi.fn();
  const onDeselectAll = vi.fn();
  useLibraryStore.setState({ currentBookshelf: books, selectedBooks: new Set() });
  render(
    <LibraryHeader
      isSelectMode
      onPullLibrary={vi.fn()}
      onImportBooksFromFiles={vi.fn()}
      onOpenCatalogManager={vi.fn()}
      onOpenFeeds={vi.fn()}
      onToggleSelectMode={vi.fn()}
      onSelectAll={onSelectAll}
      onDeselectAll={onDeselectAll}
      searchQuery=''
      searchTarget='books'
      searchConfig={{} as never}
      onSearchConfigChange={vi.fn()}
      onSearchQueryChange={vi.fn()}
      onSearchTargetChange={vi.fn()}
    />,
    { wrapper: DropdownProvider },
  );
  return { onSelectAll, onDeselectAll };
};

describe('LibraryHeader select all', () => {
  afterEach(cleanup);

  it('selects everything in view with one click', () => {
    const { onSelectAll } = renderHeader();
    fireEvent.click(screen.getByRole('button', { name: 'Select All' }));
    expect(onSelectAll).toHaveBeenCalledWith();
  });

  it('offers Deselect only while every book in view is selected', () => {
    const { onDeselectAll } = renderHeader();
    act(() => useLibraryStore.getState().setSelectedBooks(['a']));
    expect(screen.queryByRole('button', { name: 'Deselect' })).toBeNull();
    act(() => useLibraryStore.getState().setSelectedBooks(['a', 'b']));
    fireEvent.click(screen.getByRole('button', { name: 'Deselect' }));
    expect(onDeselectAll).toHaveBeenCalledOnce();
  });

  it('keeps the custom selection menu next to the button', () => {
    renderHeader();
    fireEvent.click(screen.getByRole('button', { name: 'Selection options' }));
    expect(screen.getByRole('menuitem', { name: 'Deselect all' })).toBeTruthy();
  });
});
