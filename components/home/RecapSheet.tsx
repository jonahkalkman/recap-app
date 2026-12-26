import { Colors } from "@/constants/colors";
import { Links } from "@/constants/links";
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetModalProps,
  BottomSheetTextInput,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { useFocusEffect } from "@react-navigation/native";
import { ArrowRight, Link as LinkIcon, QrCode, X } from "phosphor-react-native";
import { ReactNode, RefObject, useCallback } from "react";
import {
  ActivityIndicator,
  Share,
  StyleProp,
  StyleSheet,
  Text,
  TextInputProps,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Imperative handle exposed by every recap sheet. */
export interface RecapSheetRef {
  open: () => void;
}

const renderBackdrop = (props: BottomSheetBackdropProps) => (
  <BottomSheetBackdrop
    {...props}
    appearsOnIndex={0}
    disappearsOnIndex={-1}
    opacity={0.6}
    pressBehavior="close"
  />
);

interface RecapSheetProps
  extends Pick<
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
      backgroundStyle={styles.sheet}
      {...modalProps}
    >
      <BottomSheetView
        style={[styles.content, { paddingBottom: safeBottom + 24 }]}
      >
        <View style={styles.header}>
          {showClose && (
            <TouchableOpacity
              style={styles.close}
              onPress={() => sheetRef.current?.dismiss()}
              activeOpacity={0.7}
            >
              <X size={18} color={Colors.text.primary} weight="bold" />
            </TouchableOpacity>
          )}
        </View>
        {children}
      </BottomSheetView>
    </BottomSheetModal>
  );
}

export function SheetTitle({
  children,
  style,
}: {
  children: string;
  style?: StyleProp<TextStyle>;
}) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

interface SheetButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
}

export function SheetButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  style,
  labelStyle,
}: SheetButtonProps) {
  const inactive = disabled || loading;
  return (
    <TouchableOpacity
      style={[styles.button, inactive && styles.buttonDisabled, style]}
      activeOpacity={0.85}
      onPress={onPress}
      disabled={inactive}
    >
      {loading ? (
        <ActivityIndicator size="small" color={Colors.text.disabled} />
      ) : (
        <>
          <Text
            style={[
              styles.buttonLabel,
              disabled && styles.buttonLabelDisabled,
              labelStyle,
            ]}
          >
            {label}
          </Text>
          <ArrowRight
            size={20}
            color={disabled ? Colors.text.disabled : Colors.background.primary}
          />
        </>
      )}
    </TouchableOpacity>
  );
}

/** Name field that lifts its sheet above the keyboard. */
export function RecapNameInput(props: TextInputProps) {
  return (
    <BottomSheetTextInput
      style={styles.nameInput}
      placeholder="e.g. Weekend trip, Birthday party..."
      placeholderTextColor={Colors.text.mutedDark}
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
  /** `row` spreads the options over one line, `grid` wraps them. */
  layout?: "row" | "grid";
}

export function DurationPicker({
  options,
  selectedIndex,
  onSelect,
  layout = "row",
}: DurationPickerProps) {
  const layoutStyles = layout === "grid" ? gridStyles : rowStyles;
  return (
    <View style={layoutStyles.container}>
      {options.map((label, index) => (
        <TouchableOpacity
          key={label}
          style={[
            layoutStyles.pill,
            index === selectedIndex && layoutStyles.pillSelected,
          ]}
          activeOpacity={0.7}
          onPress={() => onSelect(index)}
        >
          <Text style={layoutStyles.label}>{label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export function ShareOptions() {
  return (
    <View style={styles.shareRow}>
      <TouchableOpacity
        style={styles.sharePill}
        activeOpacity={0.7}
        onPress={() => Share.share({ message: `Join my Recap! ${Links.join}` })}
      >
        <LinkIcon size={20} color={Colors.text.primary} weight="bold" />
        <Text style={styles.shareText}>Share link</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.sharePill} activeOpacity={0.7}>
        <QrCode size={20} color={Colors.text.primary} weight="bold" />
        <Text style={styles.shareText}>Show QR</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: Colors.background.primary,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    borderWidth: 2,
    borderBottomWidth: 0,
    borderColor: Colors.border.subtle,
  },
  content: {
    padding: 24,
    alignItems: "center",
    gap: 20,
  },
  header: {
    width: "100%",
    alignItems: "center",
  },
  handle: {
    width: 60,
    height: 10,
    borderRadius: 60,
    backgroundColor: Colors.border.subtle,
  },
  close: {
    position: "absolute",
    right: 0,
    top: -4,
    width: 38,
    height: 38,
    borderRadius: 80,
    backgroundColor: Colors.border.subtle,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "500",
    color: Colors.text.primary,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.background.white,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: Colors.background.primary,
    height: 56,
    width: "100%",
    gap: 10,
  },
  buttonDisabled: {
    backgroundColor: Colors.background.elevated,
  },
  buttonLabel: {
    fontSize: 20,
    fontWeight: "500",
    color: Colors.background.primary,
  },
  buttonLabelDisabled: {
    color: Colors.text.disabled,
  },
  nameInput: {
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    fontSize: 16,
    color: Colors.text.primary,
    width: "100%",
  },
  shareRow: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  sharePill: {
    flex: 1,
    height: 58,
    borderRadius: 16,
    backgroundColor: Colors.background.pill,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  shareText: {
    fontSize: 16,
    fontWeight: "500",
    color: Colors.text.primary,
  },
});

const rowStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  pill: {
    flex: 1,
    height: 58,
    borderRadius: 60,
    backgroundColor: Colors.background.pill,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.shadow.default,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  pillSelected: {
    borderWidth: 1,
    borderColor: Colors.border.selected,
  },
  label: {
    fontSize: 16,
    fontWeight: "500",
    color: Colors.text.primary,
  },
});

const gridStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    width: "100%",
    justifyContent: "center",
  },
  pill: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 60,
    backgroundColor: Colors.background.card,
    borderWidth: 1,
    borderColor: Colors.background.elevated,
    minWidth: "30%",
    alignItems: "center",
  },
  pillSelected: {
    borderColor: Colors.border.selected,
    backgroundColor: Colors.background.elevated,
  },
  label: {
    fontSize: 15,
    fontWeight: "500",
    color: Colors.text.primary,
  },
});
