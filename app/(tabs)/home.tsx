import { CreateRecapSheet } from "@/components/home/CreateRecapSheet";
import { PlanRecapSheet } from "@/components/home/PlanRecapSheet";
import { RecapSheetRef } from "@/components/home/RecapSheet";
import ActiveRecapCard from "@/components/recaps/ActiveRecapCard";
import NativeButton from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import ScreenTitle from "@/components/ui/screen-title";
import { Colors } from "@/constants/colors";
import { useFocusedList } from "@/hooks/use-focused-list";
import { useSession } from "@/hooks/use-session";
import { fetchActiveRecaps } from "@/lib/recaps";
import { ActiveRecap } from "@/types";
import { useRouter } from "expo-router";
import {
  ArrowRight,
  CalendarBlank,
  Camera,
  Lightning,
  QrCode,
} from "phosphor-react-native";
import { useRef } from "react";
import { FlatList, RefreshControl, StyleSheet, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

export default function HomeScreen() {
  const router = useRouter();
  const { bottom: safeBottom } = useSafeAreaInsets();
  const createSheetRef = useRef<RecapSheetRef>(null);
  const planSheetRef = useRef<RecapSheetRef>(null);
  const userId = useSession()?.user.id;
  const {
    items: recaps,
    loading,
    reload,
    refreshing,
    onRefresh,
  } = useFocusedList(userId, fetchActiveRecaps);

  const openRecap = (recap: ActiveRecap) =>
    router.push({
      pathname: "/capture",
      params: {
        recapId: recap.id,
        recapTitle: recap.title ?? "Recap",
        closesAt: recap.closes_at,
      },
    });

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <ScreenTitle>Recap</ScreenTitle>
        <FlatList
          data={recaps}
          renderItem={({ item }) => (
            <ActiveRecapCard recap={item} onPress={() => openRecap(item)} />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.text.subtle}
            />
          }
          ListEmptyComponent={
            loading ? null : (
              <EmptyState
                variant="subtle"
                icon={
                  <View style={styles.emptyIcon}>
                    <Camera
                      size={28}
                      color={Colors.accent.active}
                      weight="duotone"
                    />
                  </View>
                }
                title="No active recaps"
                subtitle="Create a recap to start capturing moments"
                style={styles.empty}
                subtitleStyle={styles.emptySubtitle}
              />
            )
          }
        />
        <View
          style={[styles.actions, { marginBottom: Math.max(safeBottom, 16) }]}
        >
          <NativeButton
            title="Start a Recap"
            onPress={() => createSheetRef.current?.open()}
            icon={
              <Lightning
                size={20}
                color={Colors.background.primary}
                weight="bold"
              />
            }
          />
          <NativeButton
            variant="outline"
            title="Plan a Recap for later"
            onPress={() => planSheetRef.current?.open()}
            icon={
              <CalendarBlank
                size={20}
                color={Colors.text.primary}
                weight="bold"
              />
            }
            iconRight={<ArrowRight size={20} color={Colors.text.primary} />}
          />
          <NativeButton
            variant="outline"
            title="Join an existing Recap"
            onPress={() => planSheetRef.current?.open()}
            icon={
              <QrCode size={20} color={Colors.text.primary} weight="bold" />
            }
            iconRight={<ArrowRight size={20} color={Colors.text.primary} />}
          />
        </View>
      </SafeAreaView>

      {userId && (
        <CreateRecapSheet
          ref={createSheetRef}
          safeBottom={safeBottom}
          userId={userId}
          onCreated={reload}
        />
      )}

      <PlanRecapSheet
        ref={planSheetRef}
        safeBottom={safeBottom}
        photos={[]}
        onSchedule={reload}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  safeArea: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    gap: 12,
  },
  actions: {
    paddingHorizontal: 24,
    gap: 12,
  },
  empty: {
    gap: 10,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    backgroundColor: Colors.background.card,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptySubtitle: {
    color: Colors.text.subtle,
  },
});
