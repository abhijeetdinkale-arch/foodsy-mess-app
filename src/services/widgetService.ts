import { Capacitor, registerPlugin } from '@capacitor/core';
import { UserProfile } from '../components/ProfileSetupModal';

interface WidgetBridgePlugin {
  syncProfile(options: {
    hostel: string;
    messNumber: string;
    messPlan: string;
    flipWeekParity: boolean;
  }): Promise<{ success: boolean }>;
  pinWidget(): Promise<{ supported: boolean; requested: boolean }>;
}

const WidgetBridge = registerPlugin<WidgetBridgePlugin>('WidgetBridge');

export async function requestPinWidget(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    const res = await WidgetBridge.pinWidget();
    return res.requested;
  } catch (err) {
    console.warn('Could not request pin widget:', err);
    return false;
  }
}

export async function syncWidgetData(profile: UserProfile | null, flipWeekParity: boolean = false) {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await WidgetBridge.syncProfile({
      hostel: profile?.hostel || 'Hostel Mess',
      messNumber: profile?.messNumber || '',
      messPlan: profile?.messPlan?.join(',') || 'breakfast,lunch,snacks,dinner',
      flipWeekParity,
    });
  } catch (err) {
    console.warn('Could not sync widget data:', err);
  }
}
