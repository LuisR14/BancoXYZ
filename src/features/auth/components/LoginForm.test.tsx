import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { ApiError } from '@/services/api/ApiError';

import { LoginForm } from './LoginForm';

const onSubmit = jest.fn();

async function submitForm(email: string, password: string) {
  await fireEvent.changeText(screen.getByLabelText('Correo electrónico'), email);
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), password);
  await fireEvent.press(screen.getByRole('button', { name: 'Iniciar sesión' }));
}

beforeEach(async () => {
  onSubmit.mockReset().mockResolvedValue(undefined);
  await render(<LoginForm onSubmit={onSubmit} />);
});

it('requires both fields', async () => {
  await submitForm('', '');

  expect(await screen.findByText('Ingresa tu correo.')).toBeTruthy();
  expect(screen.getByText('Ingresa tu contraseña.')).toBeTruthy();
  expect(onSubmit).not.toHaveBeenCalled();
});

it.each(['ana@correo', "' OR '1'='1'@correo.com"])('rejects the email %s', async (email) => {
  await submitForm(email, 'secret');

  expect(await screen.findByText('Ingresa un correo válido.')).toBeTruthy();
  expect(onSubmit).not.toHaveBeenCalled();
});

it('trims the email but never the password', async () => {
  await submitForm(' ana@correo.com ', ' secret ');

  await waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith({ email: 'ana@correo.com', password: ' secret ' }),
  );
});

it.each([
  ['unauthorized', 'Correo o contraseña incorrectos.'],
  ['network', 'No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo.'],
  ['unknown', 'No pudimos iniciar sesión. Inténtalo de nuevo.'],
] as const)('explains a failed login: %s', async (kind, message) => {
  onSubmit.mockRejectedValue(new ApiError(kind));
  await submitForm('ana@correo.com', 'secret');

  expect(await screen.findByText(message)).toBeTruthy();
});

it('blocks the button while the login is in progress', async () => {
  let finish = () => {};
  onSubmit.mockReturnValue(new Promise<void>((resolve) => (finish = resolve)));
  await submitForm('ana@correo.com', 'secret');

  const button = await screen.findByRole('button', { name: 'Iniciar sesión', busy: true });
  await fireEvent.press(button);
  expect(onSubmit).toHaveBeenCalledTimes(1);

  finish();
  expect(await screen.findByRole('button', { name: 'Iniciar sesión', busy: false })).toBeTruthy();
});

it('reveals and hides the password', async () => {
  const password = () => screen.getByLabelText('Contraseña');
  expect(password().props.secureTextEntry).toBe(true);

  await fireEvent.press(screen.getByLabelText('Mostrar contraseña'));
  expect(password().props.secureTextEntry).toBe(false);

  await fireEvent.press(screen.getByLabelText('Ocultar contraseña'));
  expect(password().props.secureTextEntry).toBe(true);
});
