import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { C } from '@/constants/cargo-styles';
import type { LatLng } from '@/lib/geo';
import { searchNominatim, type PlaceSuggestion } from '@/lib/nominatim';

type Props = {
  placeholder: string;
  value: string;
  onChangeText: (t: string) => void;
  onPlaceResolved: (place: { label: string; latLng: LatLng }) => void;
  stackIndex?: number;
  containerClassName?: string;
};

export function LocationSearchField({
  placeholder,
  value,
  onChangeText,
  onPlaceResolved,
  stackIndex = 5,
  containerClassName = '',
}: Props) {
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const reqId = useRef(0);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const q = value.trim();
    if (q.length < 2) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    const id = ++reqId.current;
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const rows = await searchNominatim(q);
        if (reqId.current !== id) return;
        setSuggestions(rows);
      } catch {
        if (reqId.current !== id) return;
        setSuggestions([]);
      } finally {
        if (reqId.current === id) setLoading(false);
      }
    }, 480);

    return () => clearTimeout(t);
  }, [value]);

  const pick = useCallback(
    (row: PlaceSuggestion) => {
      setOpen(false);
      setSuggestions([]);
      onPlaceResolved({ label: row.label, latLng: row.latLng });
    },
    [onPlaceResolved]
  );

  const onBlurInput = useCallback(() => {
    blurTimer.current = setTimeout(() => {
      setOpen(false);
    }, 200);
  }, []);

  const onFocusInput = useCallback(() => {
    if (blurTimer.current) {
      clearTimeout(blurTimer.current);
      blurTimer.current = null;
    }
    setOpen(true);
  }, []);

  return (
    <View className={`z-[1] mb-3 ${containerClassName}`} style={{ zIndex: stackIndex }}>
      <View className="flex-row items-center rounded-2xl bg-cargo-surface px-4 py-3.5">
        <TextInput
          placeholder={placeholder}
          placeholderTextColor="#94a3b8"
          value={value}
          onChangeText={(t) => {
            onChangeText(t);
            setOpen(true);
          }}
          onFocus={onFocusInput}
          onBlur={onBlurInput}
          className="min-h-[24px] flex-1 text-base text-cargo-ink"
          autoCorrect={false}
          autoCapitalize="none"
        />
        {loading ? (
          <ActivityIndicator size="small" color={C.muted} />
        ) : (
          <Ionicons name="search-outline" size={22} color="#cbd5e1" />
        )}
      </View>

      {open && suggestions.length > 0 ? (
        <View className="mt-1 max-h-[200px] overflow-hidden rounded-[14px] border border-cargo-border bg-white shadow-md">
          <ScrollView
            keyboardShouldPersistTaps="handled"
            className="max-h-[200px] flex-grow-0"
            nestedScrollEnabled
            showsVerticalScrollIndicator>
            {suggestions.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => pick(item)}
                className="flex-row items-start border-b border-cargo-border px-3 py-2.5 active:bg-cargo-surface">
                <View className="mr-2 mt-0.5">
                  <Ionicons name="location-outline" size={18} color={C.red} />
                </View>
                <Text className="flex-1 text-sm leading-[19px] text-cargo-ink" numberOfLines={2}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}
