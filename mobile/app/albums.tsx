import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as MediaLibrary from 'expo-media-library';

import { createThemedStyles, useTheme } from '@/src/theme';
import { getMediaPermission, requestMediaPermission, type MediaPermission } from '@/src/lib/media';

export default function AlbumsScreen() {
  const styles = useStyles();
  const theme = useTheme();
  const router = useRouter();

  const [perm, setPerm] = useState<MediaPermission | null>(null);
  const [albums, setAlbums] = useState<MediaLibrary.Album[] | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = await getMediaPermission();
      setPerm(p);
      if (!p.granted) {
        setAlbums(null);
        return;
      }
      const list = await MediaLibrary.getAlbumsAsync({ includeSmartAlbums: true });
      list.sort((a, b) => (b.assetCount ?? 0) - (a.assetCount ?? 0));
      setAlbums(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const header = (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <Text style={styles.title}>Albums</Text>
        <Text style={styles.subtitle}>Pick an album to clean</Text>
      </View>
      <Pressable onPress={() => router.back()} style={styles.closePill}>
        <Text style={styles.closePillText}>Close</Text>
      </Pressable>
    </View>
  );

  const permissionCard = useMemo(() => {
    if (!perm) return null;
    if (perm.granted) return null;
    return (
      <View style={styles.permissionCard}>
        <Text style={styles.permissionTitle}>Photos access needed</Text>
        <Text style={styles.permissionText}>Allow Photos access to browse albums.</Text>
        <Pressable
          style={styles.primaryButton}
          onPress={async () => {
            const next = await requestMediaPermission();
            setPerm(next);
            if (next.granted) load();
          }}>
          <Text style={styles.primaryButtonText}>Allow Photos Access</Text>
        </Pressable>
      </View>
    );
  }, [load, perm, styles]);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {header}

        {permissionCard}

        {loading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={theme.colors.textDim} />
            <Text style={styles.loadingText}>Loading albums...</Text>
          </View>
        ) : null}

        {albums ? (
          <View style={styles.list}>
            {albums.map((a) => (
              <Pressable
                key={a.id}
                style={styles.row}
                onPress={() => {
                  Alert.alert(
                    a.title || 'Album',
                    'Choose what a left swipe means in this album.',
                    [
                      {
                        text: 'Remove from album',
                        onPress: () => {
                          router.back();
                          router.push({
                            pathname: '/session',
                            params: {
                              mode: 'album',
                              albumId: a.id,
                              albumTitle: a.title || 'Album',
                              albumAction: 'remove',
                            },
                          });
                        },
                      },
                      {
                        text: 'Delete from library',
                        style: 'destructive',
                        onPress: () => {
                          router.back();
                          router.push({
                            pathname: '/session',
                            params: {
                              mode: 'album',
                              albumId: a.id,
                              albumTitle: a.title || 'Album',
                              albumAction: 'delete',
                            },
                          });
                        },
                      },
                      { text: 'Cancel', style: 'cancel' },
                    ]
                  );
                }}>
                <View style={styles.rowLeft}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {a.title || 'Untitled'}
                  </Text>
                  <Text style={styles.rowMeta}>{a.assetCount ?? 0} items</Text>
                </View>
                <Text style={styles.rowCta}>Start</Text>
              </Pressable>
            ))}
          </View>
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
    gap: theme.spacing.lg,
    paddingBottom: 60,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  headerLeft: {
    gap: 6,
    flex: 1,
  },
  title: {
    ...theme.text.title,
  },
  subtitle: {
    ...theme.text.description,
  },
  closePill: {
    ...theme.components.button,
  },
  closePillText: {
    ...theme.components.buttonText,
  },
  permissionCard: {
    ...theme.components.card,
    gap: 10,
  },
  permissionTitle: {
    ...theme.text.cardTitle,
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
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    ...theme.text.description,
  },
  list: {
    gap: 10,
  },
  row: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.base,
    borderWidth: 1,
    borderColor: theme.colors.stroke,
    backgroundColor: theme.colors.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  rowLeft: {
    flex: 1,
    gap: 4,
  },
  rowTitle: {
    ...theme.text.bodyStrong,
  },
  rowMeta: {
    ...theme.text.label,
  },
  rowCta: {
    ...theme.components.chipText,
  },
}));
