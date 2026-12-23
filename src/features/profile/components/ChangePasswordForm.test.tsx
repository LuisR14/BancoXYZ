import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { ApiError } from '@/services/api/ApiError';

import { ChangePasswordForm } from './ChangePasswordForm';

const onSubmit = jest.fn();

async function submitForm(current: string, next: string, confirmation = next) {
  await fireEvent.changeText(screen.getByLabelText('Contraseña actual'), current);
  await fireEvent.changeText(screen.getByLabelText('Nueva contraseña'), next);
  await fireEvent.changeText(screen.getByLabelText('Repite la nueva contraseña'), confirmation);
  await fireEvent.press(screen.getByRole('button', { name: 'Guardar contraseña' }));
}

beforeEach(async () => {
  onSubmit.mockReset().mockResolvedValue(undefined);
  await render(<ChangePasswordForm onSubmit={onSubmit} />);
});

it('sends the current and the new password', async () => {
  await submitForm('Actual123', 'Nueva5678');

  await waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith({
      currentPassword: 'Actual123',
      newPassword: 'Nueva5678',
    }),
  );
});

it.each([
  ['a missing current password', '', 'Nueva5678', 'Nueva5678', 'Ingresa tu contraseña actual.'],
  ['a short password', 'Actual123', 'abc1', 'abc1', /^Usa al menos 8 caracteres/],
  ['a password without numbers', 'Actual123', 'SoloLetras', 'SoloLetras', /^Usa al menos 8/],
  ['the same password', 'Actual123', 'Actual123', 'Actual123', 'Debe ser distinta de la actual.'],
  ['a different confirmation', 'Actual123', 'Nueva5678', 'Otra5678', /no coinciden/],
])('rejects %s', async (_case, current, next, confirmation, message) => {
  await submitForm(current, next, confirmation);

  expect(await screen.findByText(message)).toBeTruthy();
  expect(onSubmit).not.toHaveBeenCalled();
});

it.each([
  ['invalid-request', 'La contraseña actual no es correcta.'],
  ['network', /^No pudimos conectarnos/],
] as const)('explains a failed change: %s', async (kind, message) => {
  onSubmit.mockRejectedValue(new ApiError(kind));
  await submitForm('Actual123', 'Nueva5678');

  expect(await screen.findByText(message)).toBeTruthy();
});
