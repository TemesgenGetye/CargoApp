import { useState } from 'react';
import { Image } from 'expo-image';
import { ScrollView, Text, View } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

import { SettingsGroup } from '@/components/cargo/settings-group';
import { SettingsRow } from '@/components/cargo/settings-row';
import { ToggleRow } from '@/components/cargo/toggle-row';
import { C } from '@/constants/cargo-styles';
import { Design } from '@/constants/design-assets';

export default function ProfileTab() {
  const tabBarHeight = useBottomTabBarHeight();
  const [notify, setNotify] = useState(true);
  const [promo, setPromo] = useState(false);

  return (
    <ScrollView
      className="flex-1 bg-cargo-slateBg"
      contentContainerStyle={{ paddingBottom: tabBarHeight + 24 }}>
      <Image source={Design.profileHero} className="h-[140px] w-full" contentFit="cover" />
      <View className="rounded-b-3xl bg-white pb-6 pt-2">
        <Text className="mb-4 text-center text-lg font-semibold text-cargo-ink">Profile</Text>
        <View className="items-center">
          <Image
            source={{ uri: 'https://i.pravatar.cc/200?img=12' }}
            className="h-24 w-24 rounded-full border-[3px]"
            style={{ borderColor: C.white }}
            contentFit="cover"
          />
          <Text className="mt-3 text-xl font-bold text-cargo-ink">Abebe Balcha</Text>
        </View>
      </View>

      <View className="-mt-8 px-4">
        <SettingsGroup title="General">
          <SettingsRow
            icon="person-outline"
            title="Account information"
            subtitle="Change your account information"
          />
          <SettingsRow icon="lock-closed-outline" title="Password" subtitle="Change your password" />
          <SettingsRow
            icon="card-outline"
            title="Payment methods"
            subtitle="Add your credit & debit cards"
          />
          <SettingsRow
            icon="location-outline"
            title="Delivery locations"
            subtitle="Change your delivery locations"
          />
          <SettingsRow
            icon="people-outline"
            title="Invite your friends"
            subtitle="Get rewards for each invitation"
            isLast
          />
        </SettingsGroup>

        <SettingsGroup title="Notifications">
          <ToggleRow
            title="Notifications"
            subtitle="You will receive daily updates"
            value={notify}
            onValueChange={setNotify}
          />
          <ToggleRow
            title="Promotional notifications"
            subtitle="Get notified when promotions go live"
            value={promo}
            onValueChange={setPromo}
            isLast
          />
        </SettingsGroup>

        <SettingsGroup title="More">
          <SettingsRow icon="star-outline" title="Rate us" subtitle="Love CargoApp? Leave a review" />
          <SettingsRow icon="document-text-outline" title="FAQ" subtitle="Help center" isLast />
        </SettingsGroup>

        <SettingsGroup>
          <SettingsRow icon="log-out-outline" title="Log out" isLast />
        </SettingsGroup>
      </View>
    </ScrollView>
  );
}
