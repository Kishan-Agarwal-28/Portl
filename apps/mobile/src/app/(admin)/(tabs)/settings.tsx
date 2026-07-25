// settings.tsx
import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Typography from '@/components/ui/typography';
import Separator from '@/components/ui/separator';
import { useTheme, THEME } from '@/lib/theme';
import useStyles from '@/lib/use-styles';

export default function SettingsScreen() {
  const { theme } = useTheme();
  
  const styles = useStyles((t) => ({
    container: {
      flex: 1,
      padding: THEME[t].spacing.lg,
      paddingTop: 10,
    },
    cardContainer: {
      backgroundColor: THEME[t].colors.card,
      borderRadius: THEME[t].radius.xl,
      overflow: 'hidden',
    },
    settingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: THEME[t].spacing.lg,
    },
    iconCircle: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: THEME[t].spacing.md,
    },
    settingInfo: {
      flex: 1,
    },
    settingTitle: {
      fontSize: 16,
      fontWeight: '500',
      color: THEME[t].colors.foreground,
      marginBottom: 2,
    },
    settingSubtitle: {
      fontSize: 14,
      color: THEME[t].colors.mutedForeground,
    },
  }));

  return (
    <View style={styles.container}>
      <View style={styles.cardContainer}>
        {/* TODO: Navigate to Society profile */}
        <TouchableOpacity style={styles.settingItem} activeOpacity={0.7}>
          <View style={[styles.iconCircle, { backgroundColor: '#ede9fe' }]}>
            <Feather name="home" size={20} color="#8b5cf6" />
          </View>
          <View style={styles.settingInfo}>
            <Typography style={styles.settingTitle}>Society profile</Typography>
            <Typography style={styles.settingSubtitle}>Name, address, logo</Typography>
          </View>
        </TouchableOpacity>
        
        <Separator />

        {/* TODO: Navigate to Roles & permissions */}
        <TouchableOpacity style={styles.settingItem} activeOpacity={0.7}>
          <View style={[styles.iconCircle, { backgroundColor: '#dcfce7' }]}>
            <Feather name="shield" size={20} color="#16a34a" />
          </View>
          <View style={styles.settingInfo}>
            <Typography style={styles.settingTitle}>Roles & permissions</Typography>
            <Typography style={styles.settingSubtitle}>5 custom roles</Typography>
          </View>
        </TouchableOpacity>

        <Separator />

        {/* TODO: Navigate to Staff directory */}
        <TouchableOpacity style={styles.settingItem} activeOpacity={0.7}>
          <View style={[styles.iconCircle, { backgroundColor: '#dbeafe' }]}>
            <Feather name="users" size={20} color="#2563eb" />
          </View>
          <View style={styles.settingInfo}>
            <Typography style={styles.settingTitle}>Staff directory</Typography>
            <Typography style={styles.settingSubtitle}>12 staff members</Typography>
          </View>
        </TouchableOpacity>

        <Separator />

        {/* TODO: Navigate to Amenities */}
        <TouchableOpacity style={styles.settingItem} activeOpacity={0.7}>
          <View style={[styles.iconCircle, { backgroundColor: '#fef3c7' }]}>
            <Feather name="coffee" size={20} color="#d97706" />
          </View>
          <View style={styles.settingInfo}>
            <Typography style={styles.settingTitle}>Amenities</Typography>
            <Typography style={styles.settingSubtitle}>Pool, gym, clubhouse</Typography>
          </View>
        </TouchableOpacity>

        <Separator />

        {/* TODO: Navigate to Notifications */}
        <TouchableOpacity style={styles.settingItem} activeOpacity={0.7}>
          <View style={[styles.iconCircle, { backgroundColor: '#fee2e2' }]}>
            <Feather name="bell" size={20} color="#ef4444" />
          </View>
          <View style={styles.settingInfo}>
            <Typography style={styles.settingTitle}>Notifications</Typography>
            <Typography style={styles.settingSubtitle}>Push & email preferences</Typography>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}