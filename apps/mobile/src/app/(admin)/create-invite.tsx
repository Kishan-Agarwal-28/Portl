import { useRef, useState } from 'react';
import { View, TouchableOpacity} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import * as Sharing from 'expo-sharing';
import * as Haptics from 'expo-haptics';
import { File, Paths } from 'expo-file-system';
import * as Clipboard from 'expo-clipboard';
import { Feather } from '@expo/vector-icons';


import Typography from '@/components/ui/typography';
import Button from '@/components/ui/button';
import { useTheme, THEME } from '@/lib/theme';
import useStyles from '@/lib/use-styles';
import Bg from '@/components/bg';
import { toast } from '@/components/ui/sonner';

interface QRCodeRef {
  toDataURL: (callback: (data: string) => void) => void;
}

export default function InviteScreen() {
  const { theme } = useTheme();
  const { colors } = THEME[theme];
  
  const [inviteLink, setInviteLink] = useState("https://society.app/invite/abc123xyz");
  const qrRef = useRef<QRCodeRef | null>(null);
  
  const styles = useStyles((t) => ({
    container: {
      flex: 1,
      paddingHorizontal: 24,
      paddingTop: 60,
      alignItems: 'center',
      backgroundColor: 'transparent',
    },
    title: {
      alignSelf: 'center',
      marginBottom: 40,
      fontWeight: '600',
    },
    qrContainer: {
      borderWidth: 1.5,
      borderColor: THEME[t].colors.borderSecondary,
      borderRadius: THEME[t].radius.xl,
      padding: THEME[t].spacing['2xl'],
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 24,
    },
    description: {
      textAlign: 'center',
      marginBottom: 40,
      color: THEME[t].colors.mutedForeground,
      lineHeight: 22,
    },
    linkRow: {
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
      marginBottom: 32,
      gap: THEME[t].spacing.md,
    },
    linkDisplay: {
      flex: 1,
      borderWidth: 1.5,
      borderColor: THEME[t].colors.borderSecondary,
      borderRadius: THEME[t].radius.md,
      paddingHorizontal: THEME[t].spacing.md,
      justifyContent: 'center',
      height: 44,
      backgroundColor: THEME[t].colors.muted,
    },
    linkText: {
      color: THEME[t].colors.foreground,
      fontSize: THEME[t].typography.sm,
    },
    regenerateBtn: {
      borderWidth: 1.5,
      borderColor: THEME[t].colors.borderSecondary,
      borderRadius: THEME[t].radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      height: 44,
      width: 44,
    },
    shareBtnContainer: {
      width: '100%',
    },
  }));

  const handleCopyLink = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await Clipboard.setStringAsync(inviteLink);
    toast.success("Copied to clipboard!")
  };

  const handleRegenerate = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // Placeholder logic for regenerating a new link
    const newId = Math.random().toString(36).substring(2, 8);
    setInviteLink(`https://society.app/invite/${newId}`);
  };

  const handleShare = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    if (qrRef.current) {
      qrRef.current.toDataURL(async (data: string) => {
        try {
          const file = new File(Paths.cache, 'invite-qr.png');
          
          file.create({ overwrite: true });
          await file.write(data, { encoding: 'base64' });
          
          await Sharing.shareAsync(file.uri, {
            dialogTitle: 'Share Invite QR Code',
            mimeType: 'image/png',
          });
        } catch (error) {
          console.error("Error sharing QR code: ", error);
        }
      });
    }
  };

  return (
  <>
  <Bg/>
    <View style={styles.container}>
      <Typography variant="h1" style={styles.title}>
        Invite by QR Code
      </Typography>
      <View style={styles.qrContainer}>
        <QRCode
          value={inviteLink}
          size={200}
          getRef={(c) => {
            qrRef.current = c;
          }}
          backgroundColor="#fff"
          color={colors.foreground}
          logo={require('@/assets/images/icon.png')}
          logoSize={48}
          logoBackgroundColor="transparent"
          quietZone={24}
        />
      </View>
      <Typography variant="p" style={styles.description}>
        Share this QR code to invite{'\n'}people to the society.
      </Typography>
      <View style={styles.linkRow}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleCopyLink}
          style={styles.linkDisplay}
          accessibilityLabel="Copy invite link"
          accessibilityRole="button"
        >
          <Typography variant="p" style={styles.linkText} numberOfLines={1}>
            {inviteLink}
          </Typography>
        </TouchableOpacity>
        
        <TouchableOpacity
          onPress={handleRegenerate}
          activeOpacity={0.7}
          style={styles.regenerateBtn}
          accessibilityLabel="Regenerate invite link"
          accessibilityRole="button"
        >
          <Feather name="refresh-cw" size={18} color={colors.foreground} />
        </TouchableOpacity>
      </View>
      <Button
        title="Share"
        onPress={handleShare}
        variant="default"
        containerStyle={styles.shareBtnContainer}
      />
      
    </View>
  </>
  );
}