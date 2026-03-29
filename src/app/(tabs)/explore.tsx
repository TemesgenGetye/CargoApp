import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ShipmentMap } from '@/components/cargo/shipment-map';
import { PrimaryButton } from '@/components/cargo/primary-button';
import { TRACK_DEMO_DESTINATION, TRACK_DEMO_ORIGIN } from '@/constants/track-demo-route';
import { getCurrentLatLng, type LatLng } from '@/lib/geo';

export default function ExploreTab() {
  const insets = useSafeAreaInsets();
  const [userLL, setUserLL] = useState<LatLng | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const ll = await getCurrentLatLng();
      if (alive) setUserLL(ll);
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <View className="flex-1 bg-white">
      <View className="flex-1" style={{ paddingTop: insets.top }}>
        <ShipmentMap
          userLocation={userLL}
          pickup={TRACK_DEMO_ORIGIN}
          destination={TRACK_DEMO_DESTINATION}
          onMapPress={() => {}}
          onMapLongPress={() => {}}
        />
        <View pointerEvents="none" className="absolute bottom-0 left-0 right-0 h-40 bg-black/28" />
        <View pointerEvents="none" className="absolute bottom-28 left-6 right-6 items-center">
          <Text className="text-center text-lg font-semibold text-white">Your cargo is on its way</Text>
          <Text className="mt-1.5 text-center text-xs font-medium text-white/85">Live map · OpenStreetMap</Text>
        </View>
      </View>
      <View className="bg-white px-5 pt-2" style={{ paddingBottom: 16 + insets.bottom }}>
        <PrimaryButton label="View live tracking" onPress={() => {}} />
      </View>
    </View>
  );
}
