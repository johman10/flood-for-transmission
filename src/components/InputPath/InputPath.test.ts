import { expect, test } from 'vitest';
import { renderComponent } from '~test/component';
import { setConfigResponse } from '~test/requests';

const renderPath = async (value: string) => {
  await renderComponent(() => import('~components/ContextMenu'), {});
  const result = await renderComponent(() => import('~components/InputPath'), {
    label: 'Destination',
    value,
  });
  const input = result.getByLabelText<HTMLInputElement>('Destination');
  const openMenu = () =>
    result.user.click(
      result.getByRole('button', { name: 'Choose a common path' })
    );
  return { ...result, input, openMenu };
};

test('choosing a path fills the field and removes an earlier error', async () => {
  setConfigResponse(() => Response.json({ COMMON_PATH: ['/films', '/music'] }));
  const { getByText, input, openMenu, props, queryByText, user } =
    await renderPath('films');
  expect(input.checkValidity()).toBe(false);
  expect(input.validationMessage).toBe('This must be an absolute path.');

  await openMenu();
  await user.click(getByText('/music'));

  expect(props.value).toBe('/music');
  expect(input.value).toBe('/music');
  expect(input.checkValidity()).toBe(true);
  expect(queryByText('/films')).toBe(null);
});

test('closing the menu without a choice keeps the path', async () => {
  setConfigResponse(() => Response.json({ COMMON_PATH: ['/films'] }));
  const { openMenu, props, queryByText, user } = await renderPath('/downloads');

  await openMenu();
  expect(queryByText('/films')).not.toBe(null);
  await user.keyboard('{Escape}');

  expect(queryByText('/films')).toBe(null);
  expect(props.value).toBe('/downloads');
});

test('without common paths, the menu leads to the settings', async () => {
  const { getByText, openMenu, user } = await renderPath('/downloads');
  const { contextMenu, modals } = await import('~helpers/stores');

  await openMenu();
  await user.click(getByText(/No common paths configured yet/));

  expect(contextMenu.value).toBe(undefined);
  expect(modals.value?.props).toEqual({ activePageId: 'user-interface' });
});

test.each(['/', '/downloads', 'C:\\Downloads'])(
  '%s is an absolute path',
  async (path) => {
    const { input } = await renderPath(path);
    expect(input.checkValidity()).toBe(true);
  }
);
