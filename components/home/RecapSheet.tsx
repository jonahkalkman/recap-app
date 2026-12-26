import Button from "@/components/ui/button";
import PressableScale from "@/components/ui/pressable-scale";
import { Colors } from "@/constants/colors";
import { CARD_RADIUS } from "@/constants/layout";
import { Links } from "@/constants/links";
import { COLOR_TRANSITION } from "@/constants/motion";
import { TextStyles } from "@/constants/typography";
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetModalProps,
  BottomSheetTextInput,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { useFocusEffect } from "@react-navigation/native";
import { Link as LinkIcon, QrCode, X } from "phosphor-react-native";
import { ReactNode, RefObject, useCallback } from "react";
import { Share, StyleSheet, Text, TextInputProps, View } from "react-native";
import Animated, { Easing, FadeInRight } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import SheetBackground from "./SheetBackground";

/** Imperative handle exposed by every recap sheet. */
export interface RecapSheetRef {
  open: () => void;
}

/** Space around the floating sheet. */
const SHEET_MARGIN = 10;

const STEP_ENTERING = FadeInRight.duration(320)
  .easing(Easing.out(Easing.cubic))
  .withInitialValues({ opacity: 0, transform: [{ translateX: 28 }] });

const renderBackdrop = (props: BottomSheetBackdropProps) => (
  <BottomSheetBackdrop
    {...props}
    appearsOnIndex={0}
    disappearsOnIndex={-1}
    opacity={0.35}
    pressBehavior="close"
  />
);

interface RecapSheetProps extends Pick<
  BottomSheetModalProps,
  "snapPoints" | "enableDynamicSizing" | "onDismiss"
> {
  sheetRef: RefObject<BottomSheetModal | null>;
  safeBottom: number;
  showClose?: boolean;
  children: ReactNode;
}

/** Styled bottom sheet with a backdrop and close button. */
export function RecapSheet({
  sheetRef,
  safeBottom,
  showClose = true,
  children,
  ...modalProps
}: RecapSheetProps) {
  const { top: safeTop } = useSafeAreaInsets();

  // Sheets render above every screen, so close them when leaving this one.
  useFocusEffect(
    useCallback(() => () => sheetRef.current?.dismiss(), [sheetRef]),
  );

  return (
    <BottomSheetModal
      ref={sheetRef}
      enablePanDownToClose
      topInset={safeTop}
      keyboardBlurBehavior="restore"
      backdropComponent={renderBackdrop}
      handleIndicatorStyle={styles.handle}
      backgroundComponent={SheetBackground}
      style={styles.sheet}
      detached
      bottomInset={Math.max(safeBottom - 14, SHEET_MARGIN)}
      {...modalProps}
    >
      <BottomSheetView style={[styles.content, { paddingBottom: 24 }]}>
        {showClose && (
          <PressableScale
            style={styles.close}
            pressedScale={0.88}
            onPress={() => sheetRef.current?.dismiss()}
            accessibilityLabel="Close"
          >
            <X size={16} color={Colors.text.primary} weight="bold" />
          </PressableScale>
        )}
        {children}
      </BottomSheetView>
    </BottomSheetModal>
  );
}

/** One step of a sheet, which slides in from the right. */
export function SheetStep({ children }: { children: ReactNode }) {
  return (
    <Animated.View entering={STEP_ENTERING} style={styles.step}>
      {children}
    </Animated.View>
  );
}

export function SheetTitle({ children }: { children: string }) {
  return <Text style={styles.title}>{children}</Text>;
}

/** Name field that lifts its sheet above the keyboard. */
export function RecapNameInput(props: TextInputProps) {
  return (
    <BottomSheetTextInput
      style={styles.nameInput}
      placeholder="e.g. Weekend trip, Birthday party..."
      placeholderTextColor={Colors.text.secondary}
      selectionColor={Colors.text.primary}
      maxLength={40}
      returnKeyType="next"
      {...props}
    />
  );
}

interface DurationPickerProps {
  options: readonly string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export function DurationPicker({
  options,
  selectedIndex,
  onSelect,
}: DurationPickerProps) {
  return (
    <View style={styles.durations}>
      {options.map((label, index) => {
        const selected = index === selectedIndex;
        return (
          <PressableScale
            key={label}
            style={[
              styles.duration,
              COLOR_TRANSITION,
              selected && styles.durationSelected,
            ]}
            pressedScale={0.94}
            onPress={() => onSelect(index)}
            accessibilityState={{ selected }}
          >
            <Animated.Text
              style={[
                styles.durationText,
                COLOR_TRANSITION,
                selected && styles.durationTextSelected,
              ]}
            >
              {label}
            </Animated.Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

export function ShareOptions() {
  return (
    <View style={styles.shareRow}>
      <Button
        variant="secondary"
        icon={LinkIcon}
        title="Share link"
        onPress={() => Share.share({ message: `Join my Recap! ${Links.join}` })}
        style={styles.shareButton}
      />
      <Button
        variant="secondary"
        icon={QrCode}
        title="Show QR"
        onPress={() => {}}
        style={styles.shareButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    marginHorizontal: SHEET_MARGIN,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
  },
  step: {
    alignItems: "center",
    gap: 20,
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.border.strong,
  },
  close: {
    position: "absolute",
    right: 20,
    top: 10,
    zIndex: 1,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.glass.control,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    ...TextStyles.heading,
    textAlign: "center",
    // Keeps long titles clear of the close button
    paddingHorizontal: 40,
  },
  nameInput: {
    backgroundColor: Colors.glass.control,
    borderRadius: CARD_RADIUS,
    paddingHorizontal: 20,
    height: 58,
    fontSize: 17,
    color: Colors.text.primary,
    width: "100%",
  },
  durations: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    width: "100%",
  },
  duration: {
    flexGrow: 1,
    minWidth: "30%",
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.glass.control,
    alignItems: "center",
    justifyContent: "center",
  },
  durationSelected: {
    backgroundColor: Colors.background.paper,
  },
  durationText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  durationTextSelected: {
    color: Colors.text.dark,
  },
  shareRow: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  shareButton: {
    flex: 1,
  },
});
