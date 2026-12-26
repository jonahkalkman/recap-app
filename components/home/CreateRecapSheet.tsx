import Button from "@/components/ui/button";
import { createRecap } from "@/lib/recaps";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { ArrowRight } from "phosphor-react-native";
import { Ref, useImperativeHandle, useRef, useState } from "react";
import {
  DurationPicker,
  RecapNameInput,
  RecapSheet,
  RecapSheetRef,
  SheetStep,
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
      onDismiss={reset}
    >
      {step === 1 ? (
        <SheetStep key="name">
          <SheetTitle>Name your Recap</SheetTitle>
          <RecapNameInput
            value={title}
            onChangeText={setTitle}
            onSubmitEditing={goToDuration}
          />
          <Button
            iconRight={ArrowRight}
            title="Continue"
            onPress={goToDuration}
            disabled={!trimmedTitle}
          />
        </SheetStep>
      ) : (
        <SheetStep key="duration">
          <SheetTitle>How long should it stay open?</SheetTitle>
          <DurationPicker
            options={DURATION_LABELS}
            selectedIndex={selectedDuration}
            onSelect={setSelectedDuration}
          />
          <Button
            iconRight={ArrowRight}
            title="Create Recap"
            onPress={handleCreate}
            loading={creating}
          />
        </SheetStep>
      )}
    </RecapSheet>
  );
}
