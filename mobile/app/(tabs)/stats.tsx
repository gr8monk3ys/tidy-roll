import { useCallback, useEffect, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { createThemedStyles, useTheme } from '@/src/theme';
import { useAppStore } from '@/src/store/appStore';
import { formatBytes } from '@/src/lib/bytes';
import { getMediaPermission, presentLimitedLibraryPickerIfAvailable, type MediaPermission } from '@/src/lib/media';

function StatRow({ label, value }: { label: string; value: number | string }) {
  const styles = useStyles();
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

export default function StatsScreen() {
  const styles = useStyles();
  const theme = useTheme();
  const stats = useAppStore((s) => s.stats);
  const settings = useAppStore((s) => s.settings);
  const setSettings = useAppStore((s) => s.setSettings);
  const clearBookmarks = useAppStore((s) => s.clearBookmarks);
  const resetStats = useAppStore((s) => s.resetStats);

  const onPressResetStats = useCallback(() => {
    Alert.alert('Reset stats?', 'This will clear your all-time stats on this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: resetStats },
    ]);
  }, [resetStats]);

  const onPressClearBookmarks = useCallback(() => {
    Alert.alert('Clear bookmarks?', 'This will remove all saved bookmarks on this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearBookmarks },
    ]);
  }, [clearBookmarks]);

  const [perm, setPerm] = useState<MediaPermission | null>(null);

  const refreshPerm = useCallback(async () => {
    setPerm(await getMediaPermission());
  }, []);

  useEffect(() => {
    refreshPerm();
  }, [refreshPerm]);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Stats & Settings</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>All-time</Text>
          <StatRow label="Reviewed" value={stats.reviewed} />
          <StatRow label="Kept" value={stats.kept} />
          <StatRow label="Bookmarked" value={stats.bookmarked} />
          <StatRow label="Deleted" value={stats.deleted} />
          <StatRow label="Removed from albums" value={stats.removedFromAlbums ?? 0} />
          <StatRow label="Space reclaimed" value={formatBytes(stats.bytesReclaimed ?? 0)} />

          <View style={styles.divider} />

          <Pressable style={styles.dangerButton} onPress={onPressResetStats}>
            <Text style={styles.dangerButtonText}>Reset stats</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Preferences</Text>

          <View style={styles.toggleRow}>
            <View style={styles.toggleLeft}>
              <Text style={styles.toggleLabel}>Include videos</Text>
              <Text style={styles.toggleHint}>Shows videos in sessions (can slow down swiping).</Text>
            </View>
            <Switch
              value={settings.includeVideos}
              onValueChange={(v) => setSettings({ includeVideos: v })}
              trackColor={{ false: theme.colors.switchTrackOff, true: theme.colors.primary }}
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleLeft}>
              <Text style={styles.toggleLabel}>Haptics</Text>
              <Text style={styles.toggleHint}>Vibration feedback when you swipe.</Text>
            </View>
            <Switch
              value={settings.hapticsEnabled}
              onValueChange={(v) => setSettings({ hapticsEnabled: v })}
              trackColor={{ false: theme.colors.switchTrackOff, true: theme.colors.primary }}
            />
          </View>

          <View style={styles.divider} />

          <Pressable style={styles.dangerButton} onPress={onPressClearBookmarks}>
            <Text style={styles.dangerButtonText}>Clear bookmarks</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Photos Permission</Text>
          <Text style={styles.permissionText}>
            {perm
              ? perm.granted
                ? perm.accessPrivileges === 'limited'
                  ? 'Access: limited'
                  : 'Access: granted'
                : 'Access: not granted'
              : 'Checking...'}
          </Text>

          {perm?.granted && perm.accessPrivileges === 'limited' ? (
            <Pressable style={styles.primaryButton} onPress={presentLimitedLibraryPickerIfAvailable}>
              <Text style={styles.primaryButtonText}>Select more photos</Text>
            </Pressable>
          ) : null}

          <Pressable style={styles.secondaryButton} onPress={() => Linking.openSettings()}>
            <Text style={styles.secondaryButtonText}>Open Settings</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scroll: {
    padding: theme.spacing.lg,
    paddingBottom: 120,
    gap: theme.spacing.lg,
  },
  title: {
    ...theme.text.title,
  },
  card: {
    ...theme.components.card,
    gap: 12,
  },
  cardTitle: {
    ...theme.text.label,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statLabel: {
    ...theme.text.description,
  },
  statValue: {
    ...theme.text.bodyStrong,
    fontFamily: theme.fonts.mono,
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.stroke,
    marginTop: 4,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  toggleLeft: {
    flex: 1,
    gap: 4,
  },
  toggleLabel: {
    ...theme.text.bodyStrong,
  },
  toggleHint: {
    ...theme.text.description,
  },
  dangerButton: {
    ...theme.components.button,
    alignSelf: 'flex-start',
  },
  dangerButtonText: {
    ...theme.components.buttonText,
    color: theme.colors.toss,
  },
  permissionText: {
    ...theme.text.description,
  },
  primaryButton: {
    ...theme.components.buttonPrimary,
    alignSelf: 'flex-start',
  },
  primaryButtonText: {
    ...theme.components.buttonPrimaryText,
  },
  secondaryButton: {
    ...theme.components.button,
    alignSelf: 'flex-start',
  },
  secondaryButtonText: {
    ...theme.components.buttonText,
  },
}));
