import { render, screen } from '@testing-library/react-native';
import type { ComponentProps } from 'react';

import { TransferDetailScreen } from './TransferDetailScreen';

function renderScreen(date: string) {
  const transfer = {
    value: 250.5,
    currency: 'BRL',
    date,
    payeer: { document: '11122233344', name: 'Ana Souza' },
  };
  const props = { route: { params: { transfer } } } as unknown as ComponentProps<
    typeof TransferDetailScreen
  >;
  return render(<TransferDetailScreen {...props} />);
}

it('shows the data of a completed transfer', async () => {
  await renderScreen('2026-01-05');

  expect(screen.getByText(/250,50/)).toBeTruthy();
  expect(screen.getByText('Para Ana Souza')).toBeTruthy();
  expect(screen.getByText('11122233344')).toBeTruthy();
  expect(screen.getByText('Realizada')).toBeTruthy();
  expect(screen.getByText('5 ene 2026')).toBeTruthy();
});

it('explains when a scheduled transfer will be charged', async () => {
  await renderScreen('2999-01-05');

  expect(screen.getByText('Programada')).toBeTruthy();
  expect(screen.getByText('Se enviará el')).toBeTruthy();
  expect(screen.getByText(/^El valor se descontará/)).toBeTruthy();
});
