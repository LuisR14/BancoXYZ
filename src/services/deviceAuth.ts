import * as LocalAuthentication from 'expo-local-authentication';

/** Verifies the owner of the phone with biometrics or, failing that, the screen lock. */
export const deviceAuth = {
  /** False when the phone has neither biometrics nor a screen lock. */
  async isAvailable(): Promise<boolean> {
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    return level !== LocalAuthentication.SecurityLevel.NONE;
  },
  async authenticate(promptMessage: string): Promise<boolean> {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: 'Cancelar',
    });
    return result.success;
  },
};
