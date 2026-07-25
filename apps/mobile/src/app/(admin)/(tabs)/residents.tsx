import React, { useState, useMemo } from 'react';
import {
  View,
  FlatList,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import Input from '@/components/ui/input';
import Typography from '@/components/ui/typography';
import Button from '@/components/ui/button';
import Badge from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useTheme, THEME } from '@/lib/theme';
import useStyles from '@/lib/use-styles';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { orpc } from '@/lib/client';
import { useAuthStore } from '@/lib/auth-store';

const ROLE_FILTERS = ['All', 'owner', 'admin', 'member', 'guard'];

// Map role → display label & colours
const ROLE_DISPLAY: Record<string, { label: string; color: string; bg: string }> = {
  owner: { label: 'Owner', color: '#16a34a', bg: '#dcfce7' },
  admin: { label: 'Admin', color: '#7c3aed', bg: '#ede9fe' },
  member: { label: 'Member', color: '#2563eb', bg: '#dbeafe' },
  guard: { label: 'Guard', color: '#d97706', bg: '#fef3c7' },
};

// Deterministic avatar colour from name
const AVATAR_COLORS = [
  { color: '#8b5cf6', bg: '#ede9fe' },
  { color: '#2563eb', bg: '#dbeafe' },
  { color: '#d97706', bg: '#fef3c7' },
  { color: '#16a34a', bg: '#dcfce7' },
  { color: '#ef4444', bg: '#fee2e2' },
];
function avatarColor(name: string) {
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

export default function ResidentsScreen() {
  const { theme } = useTheme();
  const { colors } = THEME[theme];
  const { currentOrganization } = useAuthStore();
  const orgId = currentOrganization?.id ?? '';

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const { data, isLoading, refetch, isRefetching } = useQuery(
    orpc.members.list.queryOptions({
      input: {
        organizationId: orgId,
        ...(activeFilter !== 'All' ? { role: activeFilter } : {}),
      },
      enabled: !!orgId,
    })
  );

  // Client-side search filter on top of server role filter
  const members = useMemo(() => {
    if (!data?.members) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return data.members;
    return data.members.filter(
      (m) =>
        m.user.name.toLowerCase().includes(q) ||
        m.flat?.flatNumber.toLowerCase().includes(q) ||
        m.flat?.tower.name.toLowerCase().includes(q)
    );
  }, [data?.members, searchQuery]);

  const styles = useStyles((t) => ({
    container: { flex: 1 },
    searchContainer: {
      paddingHorizontal: THEME[t].spacing.lg,
      paddingTop: 20,
      paddingBottom: THEME[t].spacing.md,
    },
    chipScrollContent: {
      paddingHorizontal: THEME[t].spacing.lg,
      gap: THEME[t].spacing.sm,
      paddingBottom: THEME[t].spacing.md,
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
    listContainer: {
      backgroundColor: THEME[t].colors.card,
      marginHorizontal: THEME[t].spacing.lg,
      borderRadius: THEME[t].radius.xl,
      paddingVertical: THEME[t].spacing.sm,
      paddingHorizontal: THEME[t].spacing.lg,
    },
    listItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: THEME[t].spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: THEME[t].colors.border,
    },
    listLastItem: { borderBottomWidth: 0 },
    itemInfo: { flex: 1, marginLeft: THEME[t].spacing.md },
    buttonContainer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: THEME[t].spacing.lg,
    },
    inviteButton: { backgroundColor: '#6d28d9', paddingVertical: 14 },
    emptyContainer: {
      padding: THEME[t].spacing['2xl'],
      alignItems: 'center',
    },
  }));

  const renderHeader = () => (
    <View>
      <View style={styles.searchContainer}>
        <Input
          placeholder="Search by name or flat..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon={<Feather name="search" size={18} color={colors.mutedForeground} />}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipScrollContent}
      >
        {ROLE_FILTERS.map((filter) => {
          const isActive = activeFilter === filter;
          return (
            <TouchableOpacity
              key={filter}
              style={[styles.chip, isActive && styles.chipActive]}
              onPress={() => setActiveFilter(filter)}
              activeOpacity={0.7}
            >
              <Typography
                variant="p"
                style={isActive ? styles.chipTextActive : styles.chipText}
              >
                {filter === 'All' ? 'All' : ROLE_DISPLAY[filter]?.label ?? filter}
              </Typography>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color="#6d28d9" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderHeader()}

      <View style={styles.listContainer}>
        <FlatList
          data={members}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor="#6d28d9"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="users" size={32} color={colors.mutedForeground} />
              <Typography variant="muted" style={{ marginTop: 8 }}>
                {searchQuery ? 'No matching residents' : 'No members yet'}
              </Typography>
            </View>
          }
          renderItem={({ item, index }) => {
            const isLast = index === members.length - 1;
            const ac = avatarColor(item.user.name);
            const roleInfo = ROLE_DISPLAY[item.role] ?? {
              label: item.role,
              color: '#6d28d9',
              bg: '#ede9fe',
            };
            const flatLabel = item.flat
              ? `${item.flat.tower.name} · Flat ${item.flat.flatNumber}`
              : 'No flat assigned';

            return (
              <TouchableOpacity
                style={[styles.listItem, isLast && styles.listLastItem]}
                activeOpacity={0.7}
              >
                <Avatar name={item.user.name} size={48}>
                  <AvatarFallback style={{ backgroundColor: ac.bg }}>
                    <Typography
                      variant="p"
                      style={{ color: ac.color, fontWeight: '600' }}
                    >
                      {item.user.name.charAt(0).toUpperCase()}
                    </Typography>
                  </AvatarFallback>
                </Avatar>

                <View style={styles.itemInfo}>
                  <Typography variant="p" style={{ fontWeight: '500' }}>
                    {item.user.name}
                  </Typography>
                  <Typography variant="caption">{flatLabel}</Typography>
                </View>

                <Badge
                  label={roleInfo.label}
                  variant="secondary"
                  style={{ backgroundColor: roleInfo.bg }}
                  textStyle={{ color: roleInfo.color }}
                />
              </TouchableOpacity>
            );
          }}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="Invite new member"
          onPress={() => router.push('/(admin)/create-invite')}
          buttonStyle={styles.inviteButton}
        >
          <Feather name="plus" size={18} color="#ffffff" style={{ marginRight: 8 }} />
        </Button>
      </View>
    </View>
  );
}