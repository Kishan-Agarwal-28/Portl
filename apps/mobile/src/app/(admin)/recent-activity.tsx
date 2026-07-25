// recent-activity.tsx
import React from 'react';
import { View, FlatList, TouchableOpacity } from 'react-native';
import Typography from '@/components/ui/typography';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useTheme, THEME } from '@/lib/theme';
import useStyles from '@/lib/use-styles';
import Bg from '@/components/bg';

// TODO: Fetch paginated activity data from API
const ACTIVITY_DATA = [
  {
    id: '1',
    title: 'Visitor logged',
    subtitle: 'Tower A - Flat 301 - Delivery',
    time: '10:32 AM',
    iconLetter: 'V',
    iconColor: '#16a34a',
    iconBg: '#dcfce7',
  },
  {
    id: '2',
    title: 'Payment received',
    subtitle: 'Tower B - Flat 405 - Maintenance',
    time: '09:15 AM',
    iconLetter: 'P',
    iconColor: '#2563eb',
    iconBg: '#dbeafe',
  },
  {
    id: '3',
    title: 'Issue raised',
    subtitle: 'Tower C - Flat 102 - Plumbing',
    time: 'Yesterday',
    iconLetter: 'I',
    iconColor: '#d97706',
    iconBg: '#fef3c7',
  },
  {
    id: '4',
    title: 'Notice posted',
    subtitle: 'Water shutdown — Dec 5',
    time: 'Yesterday',
    iconLetter: 'N',
    iconColor: '#8b5cf6',
    iconBg: '#ede9fe',
  },
  {
    id: '5',
    title: 'Visitor logged',
    subtitle: 'Tower A - Flat 204 - Guest',
    time: 'Dec 2',
    iconLetter: 'V',
    iconColor: '#16a34a',
    iconBg: '#dcfce7',
  },
  {
    id: '6',
    title: 'Payment received',
    subtitle: 'Tower B - Flat 201 - Maintenance',
    time: 'Dec 1',
    iconLetter: 'P',
    iconColor: '#2563eb',
    iconBg: '#dbeafe',
  },
];

export default function RecentActivityScreen() {
  const { theme } = useTheme();
  
  const styles = useStyles((t) => ({
    container: {
      flex: 1,
    },
    listContent: {
      padding: THEME[t].spacing.lg,
      paddingTop: THEME[t].spacing.lg,
      paddingBottom: 40,
    },
    activityRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: THEME[t].colors.card,
      padding: THEME[t].spacing.lg,
      borderRadius: THEME[t].radius.xl,
      marginBottom: THEME[t].spacing.md,
      gap: THEME[t].spacing.md,
    },
    activityContent: {
      flex: 1,
    },
    titleText: {
      fontWeight: '500',
    }
  }));

  return (
    <>
    <Bg/>
    <View style={styles.container}>
      <FlatList
        data={ACTIVITY_DATA}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        // TODO: Implement onEndReached for pagination
        // TODO: Add pull-to-refresh control
        renderItem={({ item }) => (
          // TODO: Navigate to specific activity details if applicable
          <TouchableOpacity style={styles.activityRow} activeOpacity={0.7}>
            <Avatar name={item.title} size={44}>
              <AvatarFallback style={{ backgroundColor: item.iconBg }}>
                <Typography variant="p" style={{ color: item.iconColor, fontWeight: '600' }}>
                  {item.iconLetter}
                </Typography>
              </AvatarFallback>
            </Avatar>
            <View style={styles.activityContent}>
              <Typography variant="p" style={styles.titleText}>{item.title}</Typography>
              <Typography variant="caption">{item.subtitle}</Typography>
            </View>
            <Typography variant="caption">{item.time}</Typography>
          </TouchableOpacity>
        )}
      />
    </View>
    </>
  );
}