import { Fonts } from "@/constants/typography";
import { createRecap } from "@/lib/recaps";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { Ref, useImperativeHandle, useRef, useState } from "react";
import { StyleSheet } from "react-native";
import {
  DurationPicker,
  RecapNameInput,
  RecapSheet,
  RecapSheetRef,
  SheetButton,
  SheetTitle,
} from "./RecapSheet";

const HOUR = 60 * 60 * 1000;
const DURATION_OPTIONS = [
  { label: "1 hour", ms: HOUR },
  { label: "4 hours", ms: 4 * HOUR },
  { label: "24 hours", ms: 24 * HOUR },
  { label: "3 days", ms: 3 * 24 * HOUR },
  { label: "1 week", ms: 7 * 24 * HOUR },
] as const;
const DURATION_LABELS = DURATION_OPTIONS.map((option) => option.label);
const DEFAULT_DURATION = 2;

const SNAP_POINTS = ["48%"];

interface Props {
  ref: Ref<RecapSheetRef>;
  safeBottom: number;
  userId: string;
  onCreated: () => void;
}

export function CreateRecapSheet({ ref, safeBottom, userId, onCreated }: Props) {
  const sheetRef = useRef<BottomSheetModal>(null);
  const [step, setStep] = useState<1 | 2>(1);
  const [title, setTitle] = useState("");
  const [selectedDuration, setSelectedDuration] = useState(DEFAULT_DURATION);
  const [creating, setCreating] = useState(false);
  const trimmedTitle = title.trim();

  const reset = () => {
    setStep(1);
    setTitle("");
    setSelectedDuration(DEFAULT_DURATION);
    setCreating(false);
  };

  useImperativeHandle(ref, () => ({
    open: () => {
      reset();
      sheetRef.current?.present();
    },
  }));

  const goToDuration = () => {
    if (trimmedTitle) setStep(2);
  };

  const handleCreate = async () => {
    if (!trimmedTitle || creating) return;
    setCreating(true);
    try {
      await createRecap(
        userId,
        trimmedTitle,
        DURATION_OPTIONS[selectedDuration].ms,
      );
      sheetRef.current?.dismiss();
      onCreated();
    } catch (error) {
      console.error("Error creating recap:", error);
    } finally {
      setCreating(false);
    }
  };

  return (
    <RecapSheet
      sheetRef={sheetRef}
      safeBottom={safeBottom}
      snapPoints={SNAP_POINTS}
      enableDynamicSizing={false}
      onDismiss={reset}
    >
      {step === 1 ? (
        <>
          <SheetTitle style={styles.title}>Name your Recap</SheetTitle>
          <RecapNameInput
            value={title}
            onChangeText={setTitle}
            onSubmitEditing={goToDuration}
          />
          <SheetButton
            label="Continue"
            onPress={goToDuration}
            disabled={!trimmedTitle}
            style={styles.button}
            labelStyle={styles.buttonLabel}
          />
        </>
      ) : (
        <>
          <SheetTitle style={styles.title}>
            How long should it stay open?
          </SheetTitle>
          <DurationPicker
            layout="grid"
            options={DURATION_LABELS}
            selectedIndex={selectedDuration}
            onSelect={setSelectedDuration}
          />
          <SheetButton
            label="Create Recap"
            onPress={handleCreate}
            loading={creating}
            style={styles.button}
            labelStyle={styles.buttonLabel}
          />
        </>
      )}
    </RecapSheet>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 20,
    fontFamily: Fonts.serif,
  },
  button: {
    borderWidth: 0,
  },
  buttonLabel: {
    fontSize: 18,
  },
});
