import React, { useState } from 'react';
import {
  View,
  FlatList,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import Typography from '@/components/ui/typography';
import Button from '@/components/ui/button';
import Badge from '@/components/ui/badge';
import Separator from '@/components/ui/separator';
import { useTheme, THEME } from '@/lib/theme';
import useStyles from '@/lib/use-styles';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { orpc } from '@/lib/client';
import { useAuthStore } from '@/lib/auth-store';

type Tab = 'Notices' | 'Polls' | 'Complaints';
const TABS: Tab[] = ['Notices', 'Polls', 'Complaints'];

function timeAgo(date: string | Date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function CommunityScreen() {
  const { theme } = useTheme();
  const { currentOrganization } = useAuthStore();
  const orgId = currentOrganization?.id ?? '';
  const [activeTab, setActiveTab] = useState<Tab>('Notices');

  // ── Notices ────────────────────────────────────────────────────────────────
  const {
    data: noticesData,
    isLoading: noticesLoading,
    isRefetching: noticesRefetching,
    refetch: refetchNotices,
  } = useQuery(
    orpc.notices.list.queryOptions({
      input: { organizationId: orgId, limit: 30 },
      enabled: !!orgId && activeTab === 'Notices',
    })
  );

  // ── Polls ──────────────────────────────────────────────────────────────────
  const {
    data: pollsData,
    isLoading: pollsLoading,
    isRefetching: pollsRefetching,
    refetch: refetchPolls,
  } = useQuery(
    orpc.polls.list.queryOptions({
      input: { organizationId: orgId },
      enabled: !!orgId && activeTab === 'Polls',
    })
  );

  // ── Helpdesk (Complaints) ──────────────────────────────────────────────────
  const {
    data: helpdeskData,
    isLoading: helpdeskLoading,
    isRefetching: helpdeskRefetching,
    refetch: refetchHelpdesk,
  } = useQuery(
    orpc.helpdesk.list.queryOptions({
      input: { organizationId: orgId },
      enabled: !!orgId && activeTab === 'Complaints',
    })
  );

  const handleRefresh = () => {
    if (activeTab === 'Notices') refetchNotices();
    if (activeTab === 'Polls') refetchPolls();
    if (activeTab === 'Complaints') refetchHelpdesk();
  };

  const isLoading =
    (activeTab === 'Notices' && noticesLoading) ||
    (activeTab === 'Polls' && pollsLoading) ||
    (activeTab === 'Complaints' && helpdeskLoading);
  const isRefreshing =
    noticesRefetching || pollsRefetching || helpdeskRefetching;

  const styles = useStyles((t) => ({
    container: { flex: 1 },
    listContent: {
      padding: THEME[t].spacing.lg,
      paddingTop: 20,
      paddingBottom: 100,
    },
    chipScrollContent: {
      gap: THEME[t].spacing.sm,
      paddingBottom: THEME[t].spacing.lg,
    },
    chip: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: THEME[t].colors.border,
    },
    chipActive: { backgroundColor: '#6d28d9' },
    chipText: {
      fontSize: 14,
      fontWeight: '500',
      color: THEME[t].colors.mutedForeground,
    },
    chipTextActive: { color: '#ffffff' },
    postButton: {
      marginBottom: THEME[t].spacing.lg,
      borderColor: '#6d28d9',
    },
    postButtonText: { color: '#6d28d9', fontWeight: '600', fontSize: 16 },
    // Notice row
    noticeItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      padding: THEME[t].spacing.md,
    },
    indicatorContainer: {
      width: 16,
      alignItems: 'center',
      marginTop: 6,
      marginRight: THEME[t].spacing.sm,
    },
    dotUnread: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#6d28d9',
    },
    dotRead: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: THEME[t].colors.border,
    },
    noticeInfo: { flex: 1 },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 2,
    },
    noticeTitle: {
      fontSize: 15,
      fontWeight: '500',
      color: THEME[t].colors.foreground,
    },
    noticeSubtitle: {
      fontSize: 13,
      color: THEME[t].colors.mutedForeground,
    },
    // Poll row
    pollCard: {
      backgroundColor: THEME[t].colors.card,
      borderRadius: THEME[t].radius.xl,
      padding: THEME[t].spacing.lg,
      marginBottom: THEME[t].spacing.md,
    },
    pollTitle: {
      fontSize: 15,
      fontWeight: '600',
      color: THEME[t].colors.foreground,
      marginBottom: THEME[t].spacing.sm,
    },
    pollMeta: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    pollVotes: {
      fontSize: 13,
      color: THEME[t].colors.mutedForeground,
    },
    // Ticket row
    ticketCard: {
      backgroundColor: THEME[t].colors.card,
      borderRadius: THEME[t].radius.xl,
      padding: THEME[t].spacing.lg,
      marginBottom: THEME[t].spacing.md,
      flexDirection: 'row',
      alignItems: 'center',
    },
    ticketInfo: { flex: 1 },
    ticketTitle: {
      fontSize: 15,
      fontWeight: '500',
      color: THEME[t].colors.foreground,
      marginBottom: 4,
    },
    ticketSubtitle: {
      fontSize: 13,
      color: THEME[t].colors.mutedForeground,
    },
    emptyContainer: {
      padding: THEME[t].spacing['2xl'],
      alignItems: 'center',
    },
  }));

  const PRIORITY_BADGE: Record<string, { color: string; bg: string }> = {
    urgent: { color: '#dc2626', bg: '#fee2e2' },
    high: { color: '#d97706', bg: '#fef3c7' },
    medium: { color: '#2563eb', bg: '#dbeafe' },
    low: { color: '#16a34a', bg: '#dcfce7' },
  };

  const renderHeader = () => (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipScrollContent}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={[styles.chip, isActive && styles.chipActive]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.7}
            >
              <Typography
                variant="p"
                style={isActive ? styles.chipTextActive : styles.chipText}
              >
                {tab}
              </Typography>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Button
        onPress={() => router.push('/(admin)/create-community-actions')}
        variant="outline"
        buttonStyle={styles.postButton}
      >
        <Typography variant="p" style={styles.postButtonText}>
          {activeTab === 'Notices'
            ? '+ Post notice'
            : activeTab === 'Polls'
            ? '+ Create poll'
            : '+ New complaint'}
        </Typography>
      </Button>
    </View>
  );

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color="#6d28d9" />
      </View>
    );
  }

  // ── Notices list ───────────────────────────────────────────────────────────
  if (activeTab === 'Notices') {
    const notices = noticesData?.notices ?? [];
    return (
      <View style={styles.container}>
        <FlatList
          data={notices}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor="#6d28d9" />
          }
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="bell" size={32} color="#9ca3af" />
              <Typography variant="muted" style={{ marginTop: 8 }}>
                No notices yet
              </Typography>
            </View>
          }
          renderItem={({ item, index }) => {
            const isFirst = index === 0;
            const isLast = index === notices.length - 1;
            const authorName = item.createdBy?.user?.name ?? '';
            const subtitle = `${item.category} · ${timeAgo(item.createdAt)}${authorName ? ' · ' + authorName : ''}`;

            return (
              <View
                style={[
                  isFirst && { borderTopLeftRadius: 16, borderTopRightRadius: 16 },
                  isLast && { borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
                  { backgroundColor: THEME[theme].colors.card },
                ]}
              >
                <TouchableOpacity style={styles.noticeItem} activeOpacity={0.7}>
                  <View style={styles.indicatorContainer}>
                    <View style={item.isPinned ? styles.dotUnread : styles.dotRead} />
                  </View>
                  <View style={styles.noticeInfo}>
                    <View style={styles.titleRow}>
                      {item.isPinned && <Typography variant="p">📌</Typography>}
                      <Typography style={styles.noticeTitle}>{item.title}</Typography>
                    </View>
                    <Typography style={styles.noticeSubtitle}>{subtitle}</Typography>
                  </View>
                </TouchableOpacity>

                {!isLast && <Separator />}
              </View>
            );
          }}
        />
      </View>
    );
  }

  // ── Polls list ─────────────────────────────────────────────────────────────
  if (activeTab === 'Polls') {
    const polls = pollsData?.polls ?? [];
    return (
      <View style={styles.container}>
        <FlatList
          data={polls}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor="#6d28d9" />
          }
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="bar-chart-2" size={32} color="#9ca3af" />
              <Typography variant="muted" style={{ marginTop: 8 }}>
                No polls yet
              </Typography>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.pollCard} activeOpacity={0.7}>
              <Typography style={styles.pollTitle}>{item.title}</Typography>
              <View style={styles.pollMeta}>
                <Typography style={styles.pollVotes}>
                  {item._count.votes} vote{item._count.votes !== 1 ? 's' : ''} ·{' '}
                  {item.options.length} options
                </Typography>
                <Badge
                  label={item.status === 'active' ? 'Active' : 'Closed'}
                  variant="secondary"
                  style={{
                    backgroundColor:
                      item.status === 'active' ? '#dcfce7' : '#f3f4f6',
                  }}
                  textStyle={{
                    color: item.status === 'active' ? '#16a34a' : '#6b7280',
                  }}
                />
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    );
  }

  // ── Complaints (Helpdesk) list ─────────────────────────────────────────────
  const tickets = helpdeskData?.tickets ?? [];
  return (
    <View style={styles.container}>
      <FlatList
        data={tickets}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor="#6d28d9" />
        }
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="tool" size={32} color="#9ca3af" />
            <Typography variant="muted" style={{ marginTop: 8 }}>
              No complaints raised
            </Typography>
          </View>
        }
        renderItem={({ item }) => {
          const pb = PRIORITY_BADGE[item.priority] ?? PRIORITY_BADGE.medium;
          const location = item.flat
            ? `${item.flat.tower.name} · Flat ${item.flat.flatNumber}`
            : '';
          return (
            <TouchableOpacity style={styles.ticketCard} activeOpacity={0.7}>
              <View style={styles.ticketInfo}>
                <Typography style={styles.ticketTitle}>{item.title}</Typography>
                <Typography style={styles.ticketSubtitle}>
                  {location} · {item.category} · {timeAgo(item.createdAt)}
                </Typography>
              </View>
              <Badge
                label={item.priority}
                variant="secondary"
                style={{ backgroundColor: pb.bg }}
                textStyle={{ color: pb.color, textTransform: 'capitalize' }}
              />
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}