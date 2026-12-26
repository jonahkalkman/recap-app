import PastRecapCard from "@/components/recaps/PastRecapCard";
import Appear from "@/components/ui/appear";
import EmptyState from "@/components/ui/empty-state";
import LoadingView from "@/components/ui/loading-view";
import Screen from "@/components/ui/screen";
import ScreenTitle from "@/components/ui/screen-title";
import { Colors } from "@/constants/colors";
import { SCREEN_PADDING } from "@/constants/layout";
import { LIST_LAYOUT } from "@/constants/motion";
import { useFocusedList } from "@/hooks/use-focused-list";
import { useSession } from "@/hooks/use-session";
import { getRecapLabel } from "@/lib/format";
import { fetchPastRecaps } from "@/lib/recaps";
import { PastRecap } from "@/types";
import { useScrollToTop } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { ImagesSquare } from "phosphor-react-native";
import { useRef } from "react";
import { FlatList, RefreshControl, StyleSheet } from "react-native";
import Animated from "react-native-reanimated";

export default function PastRecapsScreen() {
  const router = useRouter();
  const userId = useSession()?.user.id;
  const {
    items: recaps,
    loading,
    refreshing,
    onRefresh,
  } = useFocusedList(userId, fetchPastRecaps);
  const listRef = useRef<FlatList>(null);
  useScrollToTop(listRef);

  const openRecap = (recap: PastRecap) =>
    router.push({
      pathname: "/recap-detail",
      params: { recapId: recap.id, recapTitle: getRecapLabel(recap) },
    });

  return (
    <Screen>
      <ScreenTitle>Past</ScreenTitle>
      {loading ? (
        <LoadingView />
      ) : (
        <Animated.FlatList
          ref={listRef}
          data={recaps}
          renderItem={({ item, index }) => (
            <Appear index={index}>
              <PastRecapCard recap={item} onPress={() => openRecap(item)} />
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
            <EmptyState
              icon={ImagesSquare}
              title="No past recaps yet"
              subtitle="Closed recaps will appear here"
            />
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 24,
    gap: 14,
  },
});
