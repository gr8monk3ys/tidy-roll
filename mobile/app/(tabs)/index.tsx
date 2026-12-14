import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useRouter } from 'expo-router';
import * as MediaLibrary from 'expo-media-library';
import { useFocusEffect } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';

import { createThemedStyles, useTheme } from '@/src/theme';
import { formatMonthLabel, monthBounds, monthKeyFromDate, type MonthKey } from '@/src/lib/dates';
import {
  fetchOldestAsset,
  getMediaPermission,
  presentLimitedLibraryPickerIfAvailable,
  requestMediaPermission,
  type MediaPermission,
} from '@/src/lib/media';
import { useAppStore } from '@/src/store/appStore';

function scopeKeyForMonth(monthKey: MonthKey) {
  return `month:${monthKey}`;
}

export default function HomeScreen() {
  const styles = useStyles();
  const theme = useTheme();
  const router = useRouter();
  const { settings, progressByScope, lastSession, onThisDay } = useAppStore();

  const [perm, setPerm] = useState<MediaPermission | null>(null);
  const [oldestAssetDate, setOldestAssetDate] = useState<Date | null>(null);
  const [allMonths, setAllMonths] = useState<MonthKey[]>([]);
  const [visibleMonths, setVisibleMonths] = useState<MonthKey[]>([]);
  const [monthTotals, setMonthTotals] = useState<Record<string, number>>({});
  const [loadingTotals, setLoadingTotals] = useState<Record<string, boolean>>({});

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [onThisDayDate, setOnThisDayDate] = useState(() => new Date());

  const refreshPerm = useCallback(async () => {
    setPerm(await getMediaPermission());
  }, []);

  useEffect(() => {
    refreshPerm();
  }, [refreshPerm]);

  useFocusEffect(
    useCallback(() => {
      refreshPerm();
    }, [refreshPerm])
  );

  useEffect(() => {
    if (!perm?.granted) return;
    let cancelled = false;
    (async () => {
      const oldest = await fetchOldestAsset();
      if (cancelled) return;
      setOldestAssetDate(oldest ? new Date(oldest.creationTime) : null);
    })();
    return () => {
      cancelled = true;
    };
  }, [perm?.granted]);

  useEffect(() => {
    if (!oldestAssetDate) return;

    const startMonth = new Date(oldestAssetDate.getFullYear(), oldestAssetDate.getMonth(), 1);
    const now = new Date();
    const endMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const months: MonthKey[] = [];
    for (
      let cursor = new Date(endMonth);
      cursor >= startMonth;
      cursor = new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1)
    ) {
      months.push(monthKeyFromDate(cursor));
    }

    setAllMonths(months);
    setVisibleMonths(months.slice(0, 18));
  }, [oldestAssetDate]);

  const mediaTypes = useMemo(
    () => (settings.includeVideos ? [MediaLibrary.MediaType.photo, MediaLibrary.MediaType.video] : [MediaLibrary.MediaType.photo]),
    [settings.includeVideos]
  );

  const ensureMonthTotal = useCallback(
    async (monthKey: MonthKey) => {
      if (monthTotals[monthKey] != null || loadingTotals[monthKey]) return;
      setLoadingTotals((prev) => ({ ...prev, [monthKey]: true }));
      try {
        const { start, end } = monthBounds(monthKey);
        const page = await MediaLibrary.getAssetsAsync({
          first: 1,
          createdAfter: start,
          createdBefore: end,
          sortBy: [['creationTime', false]],
          mediaType: mediaTypes,
        });
        setMonthTotals((prev) => ({ ...prev, [monthKey]: page.totalCount }));
      } catch {
        // ignore
      } finally {
        setLoadingTotals((prev) => ({ ...prev, [monthKey]: false }));
      }
    },
    [loadingTotals, mediaTypes, monthTotals]
  );

  useEffect(() => {
    if (!visibleMonths.length) return;
    visibleMonths.slice(0, 10).forEach((m) => {
      ensureMonthTotal(m);
    });
  }, [ensureMonthTotal, visibleMonths]);

  const onPressStartMonth = useCallback(
    (monthKey: MonthKey, restart: boolean) => {
      router.push({
        pathname: '/session',
        params: { mode: 'month', monthKey, restart: restart ? '1' : '0' },
      });
    },
    [router]
  );

  const onPressResumeLast = useCallback(() => {
    if (!lastSession) return;
    router.push({ pathname: '/session', params: { mode: lastSession.mode, ...lastSession.params } });
  }, [lastSession, router]);

  const onPressOnThisDay = useCallback(
    (d: Date) => {
      const month = String(d.getMonth() + 1);
      const day = String(d.getDate());
      router.push({ pathname: '/session', params: { mode: 'day', month, day } });
    },
    [router]
  );

  const onPressRecents = useCallback(() => {
    router.push({ pathname: '/session', params: { mode: 'recents' } });
  }, [router]);

  const onPressRandom = useCallback(() => {
    router.push({ pathname: '/session', params: { mode: 'random' } });
  }, [router]);

  const onPressAlbums = useCallback(() => {
    router.push({ pathname: '/albums' });
  }, [router]);

  const permissionCard = useMemo(() => {
    if (!perm) {
      return (
        <View style={styles.permissionCard}>
          <ActivityIndicator color={theme.colors.text} />
          <Text style={styles.permissionText}>Checking Photos access...</Text>
        </View>
      );
    }

    if (perm.granted) {
      if (perm.accessPrivileges === 'limited') {
        return (
          <View style={styles.permissionCard}>
            <Text style={styles.permissionTitle}>Limited access</Text>
            <Text style={styles.permissionText}>
              TidyRoll can only see selected photos. You can expand access anytime.
            </Text>
            <Pressable style={styles.permissionButton} onPress={presentLimitedLibraryPickerIfAvailable}>
              <Text style={styles.permissionButtonText}>Select more photos</Text>
            </Pressable>
          </View>
        );
      }
      return null;
    }

    return (
      <View style={styles.permissionCard}>
        <Text style={styles.permissionTitle}>Photos access needed</Text>
        <Text style={styles.permissionText}>
          We show your photos so you can swipe to keep, delete, or bookmark them. Everything stays on-device.
        </Text>
        <Pressable
          style={styles.permissionButton}
          onPress={async () => {
            if (!perm.canAskAgain) {
              Linking.openSettings();
              return;
            }
            const next = await requestMediaPermission();
            setPerm(next);
          }}>
          <Text style={styles.permissionButtonText}>
            {perm.canAskAgain ? 'Allow Photos Access' : Platform.OS === 'ios' ? 'Enable in Settings' : 'Allow'}
          </Text>
        </Pressable>
      </View>
    );
  }, [perm, styles, theme]);

  const header = (
    <View style={styles.header}>
      <Text style={styles.brand}>tidyroll</Text>
      <Text style={styles.tagline}>Swipe your camera roll clean.</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {header}
        {permissionCard}

        {lastSession ? (
          <Pressable onPress={onPressResumeLast} style={styles.resumeCard} accessibilityRole="button">
            <View style={styles.ledgerText}>
              <Text style={styles.resumeTitle}>Resume</Text>
              <Text style={styles.resumeText}>{lastSession.title}</Text>
            </View>
            <FontAwesome name="angle-right" size={22} color={theme.colors.onPrimary} />
          </Pressable>
        ) : null}

        <View style={styles.ledger}>
          <Pressable
            style={styles.ledgerRow}
            onPress={() => onPressOnThisDay(onThisDayDate)}
            accessibilityRole="button">
            <View style={styles.ledgerText}>
              <Text style={styles.modeTitle}>On This Day</Text>
              <Text style={styles.modeMeta}>
                {onThisDayDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                {onThisDay.streakCount > 0 ? ` · ${onThisDay.streakCount} day streak` : ''}
              </Text>
            </View>
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                setShowDatePicker(true);
              }}
              style={styles.modePill}>
              <Text style={styles.modePillText}>Pick date</Text>
            </Pressable>
          </Pressable>

          <View style={styles.ledgerRule} />
          <Pressable style={styles.ledgerRow} onPress={onPressRecents} accessibilityRole="button">
            <View style={styles.ledgerText}>
              <Text style={styles.modeTitle}>Recents</Text>
              <Text style={styles.modeSubtitle}>Newest first</Text>
            </View>
            <FontAwesome name="angle-right" size={22} color={theme.colors.textDim} />
          </Pressable>

          <View style={styles.ledgerRule} />
          <Pressable style={styles.ledgerRow} onPress={onPressRandom} accessibilityRole="button">
            <View style={styles.ledgerText}>
              <Text style={styles.modeTitle}>Random</Text>
              <Text style={styles.modeSubtitle}>Shuffle recents</Text>
            </View>
            <FontAwesome name="angle-right" size={22} color={theme.colors.textDim} />
          </Pressable>

          <View style={styles.ledgerRule} />
          <Pressable style={styles.ledgerRow} onPress={onPressAlbums} accessibilityRole="button">
            <View style={styles.ledgerText}>
              <Text style={styles.modeTitle}>Albums</Text>
              <Text style={styles.modeSubtitle}>Pick an album</Text>
            </View>
            <FontAwesome name="angle-right" size={22} color={theme.colors.textDim} />
          </Pressable>
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Month-by-month</Text>
          {allMonths.length > visibleMonths.length ? (
            <Pressable
              onPress={() => setVisibleMonths(allMonths.slice(0, visibleMonths.length + 18))}
              style={styles.morePill}>
              <Text style={styles.morePillText}>Load more</Text>
            </Pressable>
          ) : null}
        </View>

        {!perm?.granted ? (
          <Text style={styles.sectionHint}>Enable Photos access to view months.</Text>
        ) : !allMonths.length ? (
          <View style={styles.monthLoading}>
            <ActivityIndicator color={theme.colors.textDim} />
            <Text style={styles.sectionHint}>Indexing your library...</Text>
          </View>
        ) : (
          <View style={styles.ledger}>
            {visibleMonths.map((m, i) => {
              const total = monthTotals[m];
              const p = progressByScope[scopeKeyForMonth(m)];
              const reviewed = p?.cursor ?? 0;
              const completed = total != null && reviewed >= total && total > 0;
              const pct = total ? Math.min(100, Math.round((reviewed / total) * 100)) : 0;

              return (
                <Pressable
                  key={m}
                  accessibilityRole="button"
                  onPress={() => onPressStartMonth(m, completed)}
                  onLayout={() => ensureMonthTotal(m)}
                  style={[styles.monthRow, i > 0 && styles.monthRowRuled]}>
                  <View style={styles.monthRowLeft}>
                    <Text style={styles.monthLabel}>{formatMonthLabel(m)}</Text>
                    <Text style={styles.monthMeta}>
                      {total == null ? '...' : `${reviewed} / ${total}`}
                      {total ? ` · ${pct}%` : ''}
                    </Text>
                  </View>

                  <View style={styles.monthRowRight}>
                    {loadingTotals[m] ? <ActivityIndicator color={theme.colors.textDim} /> : null}
                    <View style={[styles.monthBadge, completed && styles.monthBadgeDone]}>
                      <Text style={[styles.monthBadgeText, completed && styles.monthBadgeTextDone]}>{completed ? 'Revisit' : reviewed > 0 ? 'Resume' : 'Start'}</Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        {showDatePicker ? (
          <DateTimePicker
            value={onThisDayDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            onChange={(e, date) => {
              setShowDatePicker(Platform.OS === 'ios');
              if (date) setOnThisDayDate(date);
            }}
          />
      ) : null}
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
  header: {
    gap: 6,
    marginBottom: theme.spacing.xs,
  },
  brand: {
    ...theme.text.title,
    fontSize: 36,
    lineHeight: 40,
  },
  tagline: {
    ...theme.text.description,
  },
  permissionCard: {
    ...theme.components.card,
    gap: theme.spacing.sm,
  },
  permissionTitle: {
    ...theme.text.cardTitle,
  },
  permissionText: {
    ...theme.text.description,
  },
  permissionButton: {
    ...theme.components.buttonPrimary,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  permissionButtonText: {
    ...theme.components.buttonPrimaryText,
  },
  resumeCard: {
    ...theme.components.buttonPrimary,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.xxl,
  },
  resumeTitle: {
    ...theme.text.label,
    color: theme.colors.onPrimary,
    opacity: 0.8,
  },
  resumeText: {
    ...theme.components.buttonPrimaryText,
    fontSize: 17,
  },
  ledger: {
    ...theme.components.card,
    padding: 0,
    overflow: 'hidden',
  },
  ledgerRow: {
    minHeight: 72,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  ledgerRule: {
    ...theme.components.hairline,
    marginLeft: theme.spacing.lg,
  },
  ledgerText: {
    flex: 1,
    gap: 4,
  },
  modeTitle: {
    ...theme.text.cardTitle,
  },
  modeSubtitle: {
    ...theme.text.description,
  },
  modeMeta: {
    ...theme.text.label,
  },
  modePill: {
    ...theme.components.button,
  },
  modePillText: {
    ...theme.components.buttonText,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: theme.spacing.md,
  },
  sectionTitle: {
    ...theme.text.cardTitle,
  },
  sectionHint: {
    ...theme.text.description,
  },
  monthLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  morePill: {
    ...theme.components.button,
  },
  morePillText: {
    ...theme.components.buttonText,
  },
  monthRow: {
    minHeight: 64,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  monthRowRuled: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.stroke,
  },
  monthRowLeft: {
    flex: 1,
    gap: 4,
  },
  monthRowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  monthLabel: {
    ...theme.text.bodyStrong,
  },
  monthMeta: {
    ...theme.text.label,
  },
  monthBadge: {
    ...theme.components.chip,
  },
  monthBadgeDone: {
    backgroundColor: theme.colors.keepSoft,
    borderColor: theme.colors.keepSoft,
  },
  monthBadgeText: {
    ...theme.components.chipText,
  },
  monthBadgeTextDone: {
    color: theme.colors.keep,
  },
}));
