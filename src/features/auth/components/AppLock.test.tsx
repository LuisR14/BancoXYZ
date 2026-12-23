import { act, render, screen } from '@testing-library/react-native';
import { AppState, Text, type AppStateStatus } from 'react-native';

import { AppLock } from './AppLock';

jest.mock('../screens/LockScreen', () => ({ LockScreen: () => null }));

let changeState: (state: AppStateStatus) => void;

beforeEach(() => {
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, listener) => {
    changeState = listener as typeof changeState;
    return { remove: jest.fn() };
  });
});

afterEach(() => jest.restoreAllMocks());

it.each([
  ['stays open after a short absence', 59_000, true],
  ['locks after a minute in the background', 60_000, false],
])('%s', async (_case, absenceMs, isOpen) => {
  await render(
    <AppLock isEnabled isInitiallyLocked={false}>
      <Text>Privado</Text>
    </AppLock>,
  );

  const now = jest.spyOn(Date, 'now').mockReturnValue(1_000_000);
  await act(async () => changeState('background'));
  now.mockReturnValue(1_000_000 + absenceMs);
  await act(async () => changeState('active'));

  expect(screen.queryByText('Privado') !== null).toBe(isOpen);
});

it('does not lock at launch when it is disabled', async () => {
  await render(
    <AppLock isEnabled={false} isInitiallyLocked>
      <Text>Privado</Text>
    </AppLock>,
  );

  expect(screen.getByText('Privado')).toBeTruthy();
});
