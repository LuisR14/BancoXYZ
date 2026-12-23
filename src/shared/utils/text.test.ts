import { isValidEmail, onlyDigits, sanitizeEmail, sanitizeText } from './text';

it('keeps only the digits of a document', () => {
  expect(onlyDigits("111.222.333-44'; DROP TABLE users;--")).toBe('11122233344');
});

it('removes invisible characters and keeps the visible ones', () => {
  expect(sanitizeText('Ana\u0000\u200b\u202e Souza\n')).toBe('Ana Souza');
  expect(sanitizeText("José O'Connor-Núñez")).toBe("José O'Connor-Núñez");
});

it('removes spaces from an email', () => {
  expect(sanitizeEmail(' demo@bancoxyz.test\u200b ')).toBe('demo@bancoxyz.test');
});

it.each(['demo@bancoxyz.test', 'ana.souza+banco@mail.example.com'])('accepts %s', (email) => {
  expect(isValidEmail(email)).toBe(true);
});

it.each([
  "'OR'1'='1'@mail.com",
  "demo@bancoxyz.test';--",
  '"demo"@bancoxyz.test',
  '<script>@mail.com',
  'demo@bancoxyz',
  'demo',
])('rejects %s', (email) => {
  expect(isValidEmail(email)).toBe(false);
});
