import { View, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import Typography from '@/components/ui/typography';
import Button from '@/components/ui/button';
import Badge from '@/components/ui/badge';
import Progress from '@/components/ui/progress';
import Separator from '@/components/ui/separator';
import { useTheme, THEME } from '@/lib/theme';
import useStyles from '@/lib/use-styles';
import { useQuery } from '@tanstack/react-query';
import { orpc } from '@/lib/client';
import { useAuthStore } from '@/lib/auth-store';
import { router } from 'expo-router';

// Format currency compactly
function formatCurrency(amount: number) {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toFixed(0)}`;
}

// Derive a badge label + colours from a bill's collection status
function billBadge(status: { total: number; paid: number }) {
  if (status.total === 0) return { label: 'No flats', bg: '#f3f4f6', color: '#6b7280' };
  if (status.paid === status.total) return { label: 'Fully paid', bg: '#dcfce7', color: '#16a34a' };
  if (status.paid === 0) return { label: 'Draft', bg: '#fee2e2', color: '#ef4444' };
  return {
    label: `${status.paid}/${status.total} paid`,
    bg: '#fef3c7',
    color: '#d97706',
  };
}

export default function BillingScreen() {
  const { currentOrganization } = useAuthStore();
  const orgId = currentOrganization?.id ?? '';

  const {
    data: statsData,
    isLoading: statsLoading,
    refetch: refetchStats,
  } = useQuery(
    orpc.bills.stats.queryOptions({
      input: { organizationId: orgId },
      enabled: !!orgId,
    })
  );

  const {
    data: billsData,
    isLoading: billsLoading,
    isRefetching,
    refetch: refetchBills,
  } = useQuery(
    orpc.bills.list.queryOptions({
      input: { organizationId: orgId },
      enabled: !!orgId,
    })
  );

  const handleRefresh = () => {
    refetchStats();
    refetchBills();
  };

  const styles = useStyles((t) => ({
    container: { flex: 1 },
    listContent: {
      padding: THEME[t].spacing.lg,
      paddingTop: 20,
      paddingBottom: 100,
    },
    card: {
      backgroundColor: THEME[t].colors.card,
      borderRadius: THEME[t].radius.xl,
      padding: THEME[t].spacing.lg,
      marginBottom: THEME[t].spacing.lg,
    },
    collectionLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: THEME[t].colors.mutedForeground,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: THEME[t].spacing.sm,
    },
    amountRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      marginBottom: THEME[t].spacing.md,
    },
    mainAmount: {
      fontSize: 32,
      fontWeight: '800',
      color: THEME[t].colors.foreground,
    },
    totalAmount: {
      flex: 1,
      textAlign: 'right',
      fontSize: 14,
      color: THEME[t].colors.mutedForeground,
    },
    progressContainer: { marginBottom: THEME[t].spacing.md },
    collectionCaption: {
      fontSize: 13,
      color: THEME[t].colors.mutedForeground,
    },
    createBtn: {
      backgroundColor: '#6d28d9',
      paddingVertical: 14,
      borderRadius: THEME[t].radius.lg,
      marginBottom: THEME[t].spacing.lg,
    },
    activeBillsHeader: {
      backgroundColor: THEME[t].colors.card,
      borderTopLeftRadius: THEME[t].radius.xl,
      borderTopRightRadius: THEME[t].radius.xl,
      padding: THEME[t].spacing.lg,
      paddingBottom: THEME[t].spacing.sm,
    },
    activeBillsItemContainer: {
      backgroundColor: THEME[t].colors.card,
      paddingHorizontal: THEME[t].spacing.lg,
    },
    activeBillsFooter: {
      backgroundColor: THEME[t].colors.card,
      borderBottomLeftRadius: THEME[t].radius.xl,
      borderBottomRightRadius: THEME[t].radius.xl,
      paddingBottom: THEME[t].spacing.lg,
      marginBottom: THEME[t].spacing.lg,
    },
    cardTitleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: THEME[t].spacing.lg,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: THEME[t].colors.foreground,
    },
    billItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 4,
    },
    billInfo: {
      flex: 1,
      paddingRight: THEME[t].spacing.md,
    },
    billTitle: {
      fontSize: 15,
      fontWeight: '500',
      color: THEME[t].colors.foreground,
      marginBottom: 4,
    },
    billSubtitle: {
      fontSize: 13,
      color: THEME[t].colors.mutedForeground,
    },
    emptyContainer: {
      padding: THEME[t].spacing['2xl'],
      alignItems: 'center',
    },
  }));

  const bills = billsData?.bills ?? [];
  const stats = statsData;

  const renderHeader = () => (
    <View>
      {/* Collection summary card */}
      <View style={styles.card}>
        <Typography style={styles.collectionLabel}>Collection Summary</Typography>

        <View style={styles.amountRow}>
          {statsLoading ? (
            <ActivityIndicator color="#6d28d9" />
          ) : (
            <>
              <Typography style={styles.mainAmount}>
                {stats ? formatCurrency(stats.collectedAmount) : '—'}
              </Typography>
              <Typography style={styles.totalAmount}>
                of {stats ? formatCurrency(stats.totalAmount) : '—'}
              </Typography>
            </>
          )}
        </View>

        <View style={styles.progressContainer}>
          <Progress value={stats?.collectionPercent ?? 0} />
        </View>

        <Typography style={styles.collectionCaption}>
          {stats
            ? `${stats.collectionPercent}% collected · ${stats.pendingCount} pending`
            : 'Loading...'}
        </Typography>
      </View>

      {/* Create bill button */}
      <Button
        title="+ Create new bill"
        onPress={() => router.push('/(admin)/create-bill')}
        buttonStyle={styles.createBtn}
      />

      {/* Active bills header */}
      <View style={styles.activeBillsHeader}>
        <Typography style={styles.cardTitle}>Active bills</Typography>
      </View>
    </View>
  );

  const renderFooter = () => (
    <View>
      <View style={styles.activeBillsFooter} />

      {bills.length === 0 && !billsLoading && (
        <View style={styles.emptyContainer}>
          <Typography variant="muted">No bills yet. Create one above.</Typography>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={bills}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            tintColor="#6d28d9"
          />
        }
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        renderItem={({ item, index }) => {
          const badge = billBadge(item.collectionStatus);
          const subtitle = `Due ${new Date(item.dueDate).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
          })} · ${formatCurrency(item.collectionStatus.totalAmount)} total`;

          return (
            <View style={styles.activeBillsItemContainer}>
              <TouchableOpacity style={styles.billItem} activeOpacity={0.7}>
                <View style={styles.billInfo}>
                  <Typography style={styles.billTitle}>{item.title}</Typography>
                  <Typography style={styles.billSubtitle}>{subtitle}</Typography>
                </View>
                <Badge
                  label={badge.label}
                  variant="secondary"
                  style={{ backgroundColor: badge.bg }}
                  textStyle={{ color: badge.color }}
                />
              </TouchableOpacity>

              {index !== bills.length - 1 && <Separator spacing={16} />}
            </View>
          );
        }}
      />
    </View>
  );
}