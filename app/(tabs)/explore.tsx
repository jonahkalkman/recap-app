import PastRecapCard from "@/components/recaps/PastRecapCard";
import EmptyState from "@/components/ui/empty-state";
import LoadingView from "@/components/ui/loading-view";
import ScreenTitle from "@/components/ui/screen-title";
import { Colors } from "@/constants/colors";
import { useFocusedList } from "@/hooks/use-focused-list";
import { useSession } from "@/hooks/use-session";
import { getRecapLabel } from "@/lib/format";
import { fetchPastRecaps } from "@/lib/recaps";
import { PastRecap } from "@/types";
import { useScrollToTop } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { useRef } from "react";
import { FlatList, RefreshControl, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScreenTitle>Past</ScreenTitle>
      {loading ? (
        <LoadingView color={Colors.text.subtle} />
      ) : (
        <FlatList
          ref={listRef}
          data={recaps}
          renderItem={({ item }) => (
            <PastRecapCard recap={item} onPress={() => openRecap(item)} />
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
            <EmptyState
              variant="subtle"
              title="No past recaps yet"
              subtitle="Closed recaps will appear here"
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 16,
  },
});
