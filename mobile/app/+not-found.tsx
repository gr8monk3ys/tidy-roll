import { Link, Stack } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { createThemedStyles } from '@/src/theme';

export default function NotFoundScreen() {
  const styles = useStyles();
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <SafeAreaView style={styles.screen} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.card}>
          <Text style={styles.title}>This screen does not exist.</Text>
          <Text style={styles.subtitle}>If you followed a broken link, head back home.</Text>

          <Link href="/" asChild>
            <Pressable style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Go to Home</Text>
            </Pressable>
          </Link>
        </View>
      </SafeAreaView>
    </>
  );
}

const useStyles = createThemedStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: theme.spacing.lg,
  },
  card: {
    ...theme.components.card,
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 10,
  },
  title: {
    ...theme.text.title,
  },
  subtitle: {
    ...theme.text.description,
    maxWidth: 320,
  },
  primaryButton: {
    ...theme.components.buttonPrimary,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  primaryButtonText: {
    ...theme.components.buttonPrimaryText,
  },
}));
