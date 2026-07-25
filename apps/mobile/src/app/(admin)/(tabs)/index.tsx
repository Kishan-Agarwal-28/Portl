import { View, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Typography from '@/components/ui/typography';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useTheme, THEME } from '@/lib/theme';
import useStyles from '@/lib/use-styles';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { orpc } from '@/lib/client';
import { useAuthStore } from '@/lib/auth-store';

export default function HomeScreen() {
  const { theme } = useTheme();
  const { colors } = THEME[theme];
  const { currentOrganization } = useAuthStore();
  const orgId = currentOrganization?.id ?? '';

  // ── Data fetching ──────────────────────────────────────────────────────────
  const { data: societyData } = useQuery(
    orpc.society.getSocietyMembersCountAndOwner.queryOptions({
      input: { id: orgId },
      enabled: !!orgId,
    })
  );

  const { data: billStats } = useQuery(
    orpc.bills.stats.queryOptions({
      input: { organizationId: orgId },
      enabled: !!orgId,
    })
  );

  const { data: helpdeskData } = useQuery(
    orpc.helpdesk.list.queryOptions({
      input: { organizationId: orgId, status: 'open' },
      enabled: !!orgId,
    })
  );

  const { data: visitorsData } = useQuery(
    orpc.visitors.list.queryOptions({
      input: { organizationId: orgId, limit: 5 },
      enabled: !!orgId,
    })
  );

  const recentActivity = visitorsData?.visitors.map((v) => ({
    id: v.id,
    title: `Visitor logged`,
    subtitle: `${v.flat.tower.name} - Flat ${v.flat.flatNumber} - ${v.name}`,
    time: new Date(v.createdAt).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    iconLetter: 'V',
    iconColor: '#16a34a',
    iconBg: '#dcfce7',
  })) ?? [];

  const pendingAmount = billStats
    ? `₹${(billStats.pendingAmount / 1000).toFixed(1)}K`
    : '—';

  const styles = useStyles((t) => ({
    container: { flex: 1 },
    listContent: {
      padding: THEME[t].spacing.lg,
      paddingBottom: 40,
    },
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: THEME[t].spacing.md,
      marginBottom: THEME[t].spacing.xl,
    },
    statCard: {
      width: '47%',
      backgroundColor: THEME[t].colors.card,
      borderRadius: THEME[t].radius.xl,
      padding: THEME[t].spacing.lg,
    },
    statIconContainer: { marginBottom: THEME[t].spacing.md },
    statValue: {
      fontSize: 24,
      fontWeight: '800',
      color: THEME[t].colors.foreground,
      marginBottom: 2,
    },
    sectionCard: {
      backgroundColor: THEME[t].colors.card,
      borderRadius: THEME[t].radius.xl,
      padding: THEME[t].spacing.lg,
      marginBottom: THEME[t].spacing.xl,
    },
    sectionTitleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: THEME[t].spacing.lg,
    },
    sectionTitle: {
      fontSize: 13,
      fontWeight: '700',
      color: THEME[t].colors.mutedForeground,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    sectionTitleNormal: {
      fontSize: 18,
      fontWeight: '700',
      color: THEME[t].colors.foreground,
    },
    seeAllText: { fontSize: 14, color: '#6d28d9', fontWeight: '500' },
    quickActionsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    actionItem: { alignItems: 'center', gap: THEME[t].spacing.sm },
    actionIconBox: {
      width: 56,
      height: 56,
      borderRadius: THEME[t].radius.lg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    activityRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: THEME[t].spacing.md,
      marginBottom: THEME[t].spacing.md,
    },
    activityContent: { flex: 1 },
    emptyActivity: {
      padding: THEME[t].spacing.lg,
      alignItems: 'center',
    },
  }));

  const renderHeader = () => (
    <View>
      {/* Stats grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Feather name="home" size={24} color="#e879f9" />
          </View>
          <Typography variant="p" style={styles.statValue}>
            {currentOrganization?.totalFlats ?? '—'}
          </Typography>
          <Typography variant="muted">Total flats</Typography>
        </View>

        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Feather name="users" size={24} color="#6d28d9" />
          </View>
          <Typography variant="p" style={styles.statValue}>
            {societyData?.membersCount ?? '—'}
          </Typography>
          <Typography variant="muted">Members</Typography>
        </View>

        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Feather name="dollar-sign" size={24} color="#f59e0b" />
          </View>
          <Typography variant="p" style={styles.statValue}>
            {pendingAmount}
          </Typography>
          <Typography variant="muted">Dues pending</Typography>
        </View>

        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Feather name="tool" size={24} color="#94a3b8" />
          </View>
          <Typography variant="p" style={styles.statValue}>
            {helpdeskData?.tickets.length ?? '—'}
          </Typography>
          <Typography variant="muted">Open issues</Typography>
        </View>
      </View>

      {/* Quick actions */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionTitleRow}>
          <Typography variant="p" style={styles.sectionTitle}>
            QUICK ACTIONS
          </Typography>
        </View>

        <View style={styles.quickActionsRow}>
          <TouchableOpacity
            style={styles.actionItem}
            activeOpacity={0.7}
            onPress={() => router.push('/(admin)/create-community-actions')}
          >
            <View style={[styles.actionIconBox, { backgroundColor: '#ede9fe' }]}>
              <Feather name="bell" size={24} color="#8b5cf6" />
            </View>
            <Typography variant="small">Notice</Typography>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionItem}
            activeOpacity={0.7}
            onPress={() => router.push('/(admin)/create-bill')}
          >
            <View style={[styles.actionIconBox, { backgroundColor: '#dcfce7' }]}>
              <Feather name="file-plus" size={24} color="#22c55e" />
            </View>
            <Typography variant="small">New bill</Typography>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionItem}
            activeOpacity={0.7}
            onPress={() => router.push('/(admin)/create-invite')}
          >
            <View style={[styles.actionIconBox, { backgroundColor: '#dbeafe' }]}>
              <Feather name="user-plus" size={24} color="#3b82f6" />
            </View>
            <Typography variant="small">Invite</Typography>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionItem} activeOpacity={0.7}>
            <View style={[styles.actionIconBox, { backgroundColor: '#fef08a' }]}>
              <Feather name="pie-chart" size={24} color="#eab308" />
            </View>
            <Typography variant="small">Reports</Typography>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent activity header */}
      <View style={styles.sectionTitleRow}>
        <Typography variant="p" style={styles.sectionTitleNormal}>
          Recent activity
        </Typography>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.push('/(admin)/recent-activity')}
        >
          <Typography variant="p" style={styles.seeAllText}>
            See all
          </Typography>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={recentActivity}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <View style={styles.emptyActivity}>
            <Typography variant="muted">No recent activity</Typography>
          </View>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.activityRow,
              { backgroundColor: colors.card, padding: 16, borderRadius: 16 },
            ]}
          >
            <Avatar name={item.title} size={40}>
              <AvatarFallback style={{ backgroundColor: item.iconBg }}>
                <Typography
                  variant="p"
                  style={{ color: item.iconColor, fontWeight: '600' }}
                >
                  {item.iconLetter}
                </Typography>
              </AvatarFallback>
            </Avatar>
            <View style={styles.activityContent}>
              <Typography variant="p" style={{ fontWeight: '500' }}>
                {item.title}
              </Typography>
              <Typography variant="caption">{item.subtitle}</Typography>
            </View>
            <Typography variant="caption">{item.time}</Typography>
          </View>
        )}
      />
    </View>
  );
}