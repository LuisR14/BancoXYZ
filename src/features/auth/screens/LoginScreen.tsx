import Ionicons from '@expo/vector-icons/Ionicons';
import { StatusBar } from 'expo-status-bar';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, SlideInDown, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radius, spacing, typography } from '@/theme';

import { LoginForm } from '../components/LoginForm';
import { useAuth } from '../context/AuthContext';

export function LoginScreen() {
  const { signIn } = useAuth();

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <KeyboardAvoidingView behavior="padding" style={styles.keyboardArea}>
        <ScrollView
          bounces={false}
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <SafeAreaView edges={['top']} style={styles.header}>
            <Animated.View entering={ZoomIn.duration(400)} style={styles.logo}>
              <Ionicons name="wallet-outline" size={36} color={colors.primary} />
            </Animated.View>
            <Animated.View entering={FadeInDown.delay(150).duration(400)}>
              <Text accessibilityRole="header" style={styles.brand}>
                BancoXYZ
              </Text>
              <Text style={styles.tagline}>Tu dinero, simple y seguro</Text>
            </Animated.View>
          </SafeAreaView>
          <Animated.View entering={SlideInDown.duration(500)} style={styles.sheet}>
            <SafeAreaView edges={['bottom']} style={styles.sheetContent}>
              <Text style={styles.welcome}>Ingresa a tu cuenta</Text>
              <LoginForm onSubmit={signIn} />
            </SafeAreaView>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.primary },
  // Matches the sheet, so the space reserved for the keyboard looks like part of it.
  keyboardArea: { flex: 1, backgroundColor: colors.background },
  scroll: { backgroundColor: colors.primary },
  scrollContent: { flexGrow: 1 },
  header: { flex: 1, justifyContent: 'center', gap: spacing.md, padding: spacing.lg },
  logo: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    backgroundColor: colors.accent,
  },
  brand: { ...typography.title, color: colors.onPrimary },
  tagline: { ...typography.body, color: colors.accent },
  sheet: {
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.background,
  },
  sheetContent: { gap: spacing.lg, padding: spacing.lg },
  welcome: { ...typography.subtitle, color: colors.text },
});
