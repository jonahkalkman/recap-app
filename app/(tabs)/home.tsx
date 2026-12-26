import { CreateRecapSheet } from "@/components/home/CreateRecapSheet";
import { PlanRecapSheet } from "@/components/home/PlanRecapSheet";
import { RecapSheetRef } from "@/components/home/RecapSheet";
import ActiveRecapCard from "@/components/recaps/ActiveRecapCard";
import Appear from "@/components/ui/appear";
import Button from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import Screen from "@/components/ui/screen";
import ScreenTitle from "@/components/ui/screen-title";
import { Colors } from "@/constants/colors";
import { SCREEN_PADDING } from "@/constants/layout";
import { LIST_LAYOUT } from "@/constants/motion";
import { useFocusedList } from "@/hooks/use-focused-list";
import { useSession } from "@/hooks/use-session";
import { fetchActiveRecaps } from "@/lib/recaps";
import { ActiveRecap } from "@/types";
import { useRouter } from "expo-router";
import {
  CalendarBlank,
  Camera,
  Lightning,
  QrCode,
} from "phosphor-react-native";
import { useRef } from "react";
import { RefreshControl, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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
    <Screen>
      <ScreenTitle>Recap</ScreenTitle>
      <Animated.FlatList
        data={recaps}
        renderItem={({ item, index }) => (
          <Appear index={index}>
            <ActiveRecapCard recap={item} onPress={() => openRecap(item)} />
          </Appear>
        )}
        itemLayoutAnimation={LIST_LAYOUT}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.text.muted}
          />
        }
        ListEmptyComponent={
          loading ? null : (
            <EmptyState
              icon={Camera}
              title="No active recaps"
              subtitle="Create a recap to start capturing moments"
            />
          )
        }
      />
      <Appear index={2} style={styles.actions}>
        <Button
          title="Start a Recap"
          icon={Lightning}
          onPress={() => createSheetRef.current?.open()}
        />
        <View style={styles.secondaryActions}>
          <Button
            variant="secondary"
            title="Plan a Recap"
            icon={CalendarBlank}
            onPress={() => planSheetRef.current?.open()}
            style={styles.secondaryAction}
          />
          <Button
            variant="secondary"
            title="Join a Recap"
            icon={QrCode}
            onPress={() => planSheetRef.current?.open()}
            style={styles.secondaryAction}
          />
        </View>
      </Appear>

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
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 16,
    gap: 12,
  },
  actions: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 16,
    gap: 10,
  },
  secondaryActions: {
    flexDirection: "row",
    gap: 10,
  },
  secondaryAction: {
    flex: 1,
  },
});
