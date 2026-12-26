import type { Snippet } from 'svelte';
import { expect, test } from 'vitest';
import { renderComponent } from '~test/component';

const renderTranslation = async (
  props: Record<string, unknown>
): Promise<HTMLElement> => {
  const { createRawSnippet } = await import('svelte');
  const strong: Snippet<[string]> = createRawSnippet((getText) => ({
    render: () => '<strong></strong>',
    setup: (element) => {
      element.textContent = getText();
    },
  }));
  const { container } = await renderComponent(
    () => import('~components/Translation'),
    {
      key: 'torrentDetails.files.selected',
      values: { count: 2 },
      tags: { strong },
      ...props,
    }
  );
  return container;
};

test('shows the tags, and keeps the spaces around them', async () => {
  const container = await renderTranslation({});

  expect(container.textContent).toBe('2 files selected');
  expect(container.querySelector('strong')?.textContent).toBe('2');
});

test('shows only the text of an unknown tag', async () => {
  const container = await renderTranslation({ tags: {} });

  expect(container.textContent).toBe('2 files selected');
  expect(container.querySelector('strong')).toBeNull();
});

test('shows HTML in a value as text', async () => {
  const active = '<img><small>2</small>';
  const container = await renderTranslation({
    key: 'torrentList.connections',
    values: { active, connected: 3 },
  });

  expect(container.textContent).toBe(`${active} of 3`);
  expect(container.querySelector('img')).toBeNull();
});
