// gate-control-search.tsx
import React, { useState, useEffect } from 'react';
import { View, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import Typography from '@/components/ui/typography';
import Input from '@/components/ui/input';
import Skeleton from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useTheme, THEME } from '@/lib/theme';
import useStyles from '@/lib/use-styles';
import { Feather } from '@expo/vector-icons';

const MOCK_DATA = {
  header: {
    tower: "Tower A",
    shift: "Shift 8 AM – 8 PM",
    guardName: "Guard",
    guardInitial: "G",
  },
  residents: [
    { id: '1', name: 'Priya Sharma', details: 'Tower B · Flat 204', initial: 'P', color: '#8b5cf6', bg: '#ede9fe' },
    { id: '2', name: 'Arun Mehta', details: 'Tower A · Flat 301', initial: 'A', color: '#10b981', bg: '#dcfce7' },
    { id: '3', name: 'Sunita Rao', details: 'Tower A · Flat 102', initial: 'S', color: '#f59e0b', bg: '#fef3c7' },
    { id: '4', name: 'Kiran Das', details: 'Tower B · Flat 310', initial: 'K', color: '#3b82f6', bg: '#dbeafe' },
  ],
};

export default function GateControlSearchScreen() {
  const { theme } = useTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<typeof MOCK_DATA | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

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
    listContent: {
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
    searchContainer: {
      marginBottom: THEME[t].spacing.lg,
    },
    searchInput: {
      backgroundColor: THEME[t].colors.card,
      borderWidth: 0,
      borderRadius: THEME[t].radius.lg,
      height: 48,
    },
    listCard: {
      backgroundColor: THEME[t].colors.card,
      borderRadius: THEME[t].radius.xl,
      paddingHorizontal: THEME[t].spacing.lg,
    },
    residentItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: THEME[t].spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: THEME[t].colors.border,
    },
    residentItemLast: {
      borderBottomWidth: 0,
    },
    infoContainer: {
      flex: 1,
      marginLeft: THEME[t].spacing.md,
    },
    nameText: {
      fontSize: 16,
      fontWeight: '500',
      color: THEME[t].colors.foreground,
      marginBottom: 2,
    },
    detailsText: {
      fontSize: 14,
      color: THEME[t].colors.mutedForeground,
    },
  }));

  const renderHeader = () => (
    <View>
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

      <View style={styles.searchContainer}>
        <Input
          placeholder="Search resident or flat..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          inputStyle={styles.searchInput}
          leftIcon={
            isLoading ? null : <Feather name="search" size={18} color={THEME[theme].colors.mutedForeground} />
          }
        />
      </View>
    </View>
  );

  const listData = isLoading 
    ? Array.from({ length: 5 }).map((_, i) => ({ id: `skel-${i}`, isSkeleton: true }))
    : data?.residents || [];

  return (
    <View style={styles.container}>
      <FlatList
        data={listData}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
        renderItem={({ item, index }) => {
          const isLast = index === listData.length - 1;
          const isFirst = index === 0;

          return (
            <View style={[
              styles.listCard,
              !isFirst && { borderTopLeftRadius: 0, borderTopRightRadius: 0, paddingTop: 0 },
              !isLast && { borderBottomLeftRadius: 0, borderBottomRightRadius: 0, paddingBottom: 0 }
            ]}>
              <TouchableOpacity 
                style={[styles.residentItem, isLast && styles.residentItemLast]} 
                activeOpacity={0.7}
                disabled={item.isSkeleton}
              >
                {item.isSkeleton ? (
                  <Skeleton style={{ width: 44, height: 44, borderRadius: 22 }} />
                ) : (
                  <Avatar name={item.name} size={44}>
                    <AvatarFallback style={{ backgroundColor: item.bg }}>
                      <Typography variant="p" style={{ color: item.color, fontWeight: '600' }}>
                        {item.initial}
                      </Typography>
                    </AvatarFallback>
                  </Avatar>
                )}

                <View style={styles.infoContainer}>
                  {item.isSkeleton ? (
                    <>
                      <Skeleton style={{ width: '50%', height: 16, marginBottom: 6 }} />
                      <Skeleton style={{ width: '35%', height: 14 }} />
                    </>
                  ) : (
                    <>
                      <Typography style={styles.nameText}>{item.name}</Typography>
                      <Typography style={styles.detailsText}>{item.details}</Typography>
                    </>
                  )}
                </View>
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </View>
  );
}