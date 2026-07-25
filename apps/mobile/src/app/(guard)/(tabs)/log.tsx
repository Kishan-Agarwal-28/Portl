import React, { useState, useEffect } from 'react';
import { View, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import Typography from '@/components/ui/typography';
import Skeleton from '@/components/ui/skeleton';
import Badge from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useTheme, THEME } from '@/lib/theme';
import useStyles from '@/lib/use-styles';

// Mock API Data
const MOCK_DATA = {
  header: {
    tower: "Tower A",
    shift: "Shift 8 AM – 8 PM",
    guardName: "Guard",
    guardInitial: "G",
  },
  logs: [
    { id: '1', type: 'IN', name: 'Rahul Kumar', details: 'Flat 301 · QR scan', time: '10:32 AM' },
    { id: '2', type: 'OUT', name: 'Zomato delivery', details: 'Flat 204 · Walk-in', time: '10:15 AM' },
    { id: '3', type: 'IN', name: 'Priya Nair', details: 'Flat 102 · Walk-in', time: '9:48 AM' },
    { id: '4', type: 'IN', name: 'Anita Desai', details: 'Flat 407 · QR scan', time: '9:20 AM' },
    { id: '5', type: 'OUT', name: 'Rajesh Patel', details: 'Flat 310 · QR scan', time: '8:55 AM' },
  ],
};

export default function GateControlLogScreen() {
  const { theme } = useTheme();
  const { colors } = THEME[theme];

  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<typeof MOCK_DATA | null>(null);

  useEffect(() => {
    // Simulate network fetch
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
    filterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: THEME[t].spacing.lg,
      gap: THEME[t].spacing.md,
    },
    datePickerTrigger: {
      flex: 1,
      backgroundColor: THEME[t].colors.card,
      borderWidth: 1,
      borderColor: THEME[t].colors.border,
      borderRadius: THEME[t].radius.lg,
      height: 48,
      justifyContent: 'center',
      alignItems: 'flex-end',
      paddingHorizontal: THEME[t].spacing.lg,
    },
    dateText: {
      fontSize: 15,
      color: THEME[t].colors.mutedForeground,
      fontWeight: '500',
    },
    filterText: {
      fontSize: 16,
      fontWeight: '700',
      color: THEME[t].colors.foreground,
      paddingHorizontal: THEME[t].spacing.sm,
    },
    logItemContainer: {
      backgroundColor: THEME[t].colors.card,
      padding: THEME[t].spacing.lg,
    },
    logItemFirst: {
      borderTopLeftRadius: THEME[t].radius.xl,
      borderTopRightRadius: THEME[t].radius.xl,
    },
    logItemLast: {
      borderBottomLeftRadius: THEME[t].radius.xl,
      borderBottomRightRadius: THEME[t].radius.xl,
    },
    logItemBorder: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: THEME[t].colors.border,
    },
    logItemRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    badgeContainer: {
      width: 48,
      marginRight: THEME[t].spacing.md,
      alignItems: 'center',
      paddingTop: 2,
    },
    infoContainer: {
      flex: 1,
    },
    nameText: {
      fontSize: 16,
      fontWeight: '500',
      color: THEME[t].colors.foreground,
      marginBottom: 4,
    },
    detailsText: {
      fontSize: 14,
      color: THEME[t].colors.mutedForeground,
    },
    timeText: {
      fontSize: 13,
      color: THEME[t].colors.mutedForeground,
    },
  }));

  const renderBadge = (type: string) => {
    const isOut = type === 'OUT';
    return (
      <Badge 
        label={type} 
        variant="secondary"
        style={{ 
          backgroundColor: isOut ? '#fef3c7' : '#dcfce7',
          paddingHorizontal: 8,
          borderRadius: 8,
        }}
        textStyle={{ 
          color: isOut ? '#d97706' : '#16a34a',
          fontSize: 11,
          fontWeight: '700'
        }}
      />
    );
  };

  const renderHeader = () => (
    <View>
      <View style={styles.headerRow}>
        <View>
          <Typography style={styles.headerTitle}>Gate control</Typography>
          {isLoading ? (
            <Skeleton style={{ height: 16, width: 180, marginTop: 4 }} />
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

      <View style={styles.filterRow}>
        <TouchableOpacity style={styles.datePickerTrigger} activeOpacity={0.7}>
          {isLoading ? (
            <Skeleton style={{ height: 16, width: 100 }} />
          ) : (
            <Typography style={styles.dateText}>Today, Dec 4</Typography>
          )}
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.7}>
          <Typography style={styles.filterText}>Filter</Typography>
        </TouchableOpacity>
      </View>
    </View>
  );

  // Use a combined list for FlatList (Skeletons if loading, else real data)
  const listData = isLoading 
    ? Array.from({ length: 6 }).map((_, index) => ({ id: `skeleton-${index}`, isSkeleton: true }))
    : data?.logs || [];

  return (
    <View style={styles.container}>
      <FlatList
        data={listData}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
        renderItem={({ item, index }) => {
          const isFirst = index === 0;
          const isLast = index === listData.length - 1;

          return (
            <View style={[
              styles.logItemContainer,
              isFirst && styles.logItemFirst,
              isLast && styles.logItemLast,
              !isLast && styles.logItemBorder,
            ]}>
              <View style={styles.logItemRow}>
                <View style={styles.badgeContainer}>
                  {item.isSkeleton ? (
                    <Skeleton style={{ width: 42, height: 22, borderRadius: 8 }} />
                  ) : (
                    renderBadge(item.type)
                  )}
                </View>
                
                <View style={styles.infoContainer}>
                  {item.isSkeleton ? (
                    <>
                      <Skeleton style={{ width: '60%', height: 16, marginBottom: 8 }} />
                      <Skeleton style={{ width: '80%', height: 14 }} />
                    </>
                  ) : (
                    <>
                      <Typography style={styles.nameText}>{item.name}</Typography>
                      <Typography style={styles.detailsText}>{item.details}</Typography>
                    </>
                  )}
                </View>
                
                {item.isSkeleton ? (
                  <Skeleton style={{ width: 50, height: 14, marginTop: 2 }} />
                ) : (
                  <Typography style={styles.timeText}>{item.time}</Typography>
                )}
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}