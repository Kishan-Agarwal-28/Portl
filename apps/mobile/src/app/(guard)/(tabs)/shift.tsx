// gate-control-shift.tsx
import React, { useState, useEffect } from 'react';
import { View, ScrollView } from 'react-native';
import Typography from '@/components/ui/typography';
import Button from '@/components/ui/button';
import Skeleton from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useTheme, THEME } from '@/lib/theme';
import useStyles from '@/lib/use-styles';

const MOCK_DATA = {
  header: {
    tower: "Tower A",
    shift: "Shift 8 AM – 8 PM",
    guardName: "Guard",
    guardInitial: "G",
  },
  shift: {
    status: "On duty",
    since: "Since 8:00 AM",
    elapsed: "2h 41m elapsed",
  },
  summary: {
    entries: 14,
    exits: 11,
    qrScans: 8,
  }
};

export default function GateControlShiftScreen() {
  const { theme } = useTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<typeof MOCK_DATA | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setData(MOCK_DATA);
      setIsLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const styles = useStyles((t) => ({
    container: {
      flex: 1,
      backgroundColor: THEME[t].colors.secondary,
    },
    scrollContent: {
      padding: THEME[t].spacing.lg,
      paddingTop: 60,
      paddingBottom: 40,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: THEME[t].spacing.xl,
    },
    headerTitle: {
      fontWeight: '700',
      fontSize: 24,
      color: THEME[t].colors.foreground,
      marginBottom: 4,
    },
    card: {
      backgroundColor: THEME[t].colors.card,
      borderRadius: THEME[t].radius.xl,
      padding: THEME[t].spacing.xl,
      marginBottom: THEME[t].spacing.lg,
      alignItems: 'center',
    },
    shiftLabel: {
      fontSize: 14,
      color: THEME[t].colors.mutedForeground,
      marginBottom: THEME[t].spacing.xs,
    },
    shiftStatus: {
      fontSize: 32,
      fontWeight: '800',
      color: THEME[t].colors.foreground,
      marginBottom: THEME[t].spacing.xs,
    },
    shiftSubtext: {
      fontSize: 14,
      color: THEME[t].colors.mutedForeground,
      marginBottom: THEME[t].spacing.xl,
    },
    checkoutButton: {
      width: '80%',
      height: 48,
      borderColor: '#6366f1',
    },
    checkoutButtonText: {
      color: '#6366f1',
      fontSize: 16,
      fontWeight: '600',
    },
    summaryCard: {
      backgroundColor: THEME[t].colors.card,
      borderRadius: THEME[t].radius.xl,
      padding: THEME[t].spacing.lg,
    },
    summaryLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: THEME[t].colors.mutedForeground,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: THEME[t].spacing.lg,
    },
    statsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: THEME[t].spacing.sm,
    },
    statItem: {
      alignItems: 'center',
      flex: 1,
    },
    statValue: {
      fontSize: 24,
      fontWeight: '800',
      color: THEME[t].colors.foreground,
      marginBottom: 4,
    },
    statSubtext: {
      fontSize: 13,
      color: THEME[t].colors.mutedForeground,
    }
  }));

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Header Section */}
        <View style={styles.headerRow}>
          <View>
            <Typography style={styles.headerTitle}>Gate control</Typography>
            {isLoading ? (
              <Skeleton style={{ height: 16, width: 160, marginTop: 4 }} />
            ) : (
              <Typography variant="muted">
                {data?.header.tower} · {data?.header.shift}
              </Typography>
            )}
          </View>
          
          {isLoading ? (
            <Skeleton style={{ width: 44, height: 44, borderRadius: 22 }} />
          ) : (
            <Avatar name={data?.header.guardName || "Guard"} size={44}>
              <AvatarFallback style={{ backgroundColor: '#10b981' }}>
                <Typography variant="p" style={{ color: '#ffffff', fontWeight: '700' }}>
                  {data?.header.guardInitial}
                </Typography>
              </AvatarFallback>
            </Avatar>
          )}
        </View>

        {/* Shift Status Card */}
        <View style={styles.card}>
          <Typography style={styles.shiftLabel}>Shift status</Typography>
          
          {isLoading ? (
            <>
              <Skeleton style={{ height: 36, width: 140, marginBottom: 8, marginTop: 4 }} />
              <Skeleton style={{ height: 16, width: 200, marginBottom: 24 }} />
              <Skeleton style={{ height: 48, width: '80%', borderRadius: 12 }} />
            </>
          ) : (
            <>
              <Typography style={styles.shiftStatus}>{data?.shift.status}</Typography>
              <Typography style={styles.shiftSubtext}>
                {data?.shift.since} · {data?.shift.elapsed}
              </Typography>
              <Button 
                variant="outline" 
                buttonStyle={styles.checkoutButton}
                onPress={() => {}}
              >
                <Typography style={styles.checkoutButtonText}>Check out</Typography>
              </Button>
            </>
          )}
        </View>

        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <Typography style={styles.summaryLabel}>Today's summary</Typography>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              {isLoading ? (
                <Skeleton style={{ height: 28, width: 36, marginBottom: 6 }} />
              ) : (
                <Typography style={styles.statValue}>{data?.summary.entries}</Typography>
              )}
              <Typography style={styles.statSubtext}>Entries</Typography>
            </View>

            <View style={styles.statItem}>
              {isLoading ? (
                <Skeleton style={{ height: 28, width: 36, marginBottom: 6 }} />
              ) : (
                <Typography style={styles.statValue}>{data?.summary.exits}</Typography>
              )}
              <Typography style={styles.statSubtext}>Exits</Typography>
            </View>

            <View style={styles.statItem}>
              {isLoading ? (
                <Skeleton style={{ height: 28, width: 24, marginBottom: 6 }} />
              ) : (
                <Typography style={styles.statValue}>{data?.summary.qrScans}</Typography>
              )}
              <Typography style={styles.statSubtext}>QR scans</Typography>
            </View>
          </View>
        </View>

      </ScrollView>
    </View>
  );
}