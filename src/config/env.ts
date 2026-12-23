export const env = {
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? 'https://api.bancoxyz.test',
  useMockApi: process.env.EXPO_PUBLIC_USE_MOCK_API !== 'false',
} as const;
