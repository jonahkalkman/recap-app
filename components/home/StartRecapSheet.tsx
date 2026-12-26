import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { Ref, useImperativeHandle, useRef, useState } from "react";
import PolaroidStack, { PhotoCard } from "./PolaroidStack";
import {
  DurationPicker,
  RecapSheet,
  RecapSheetRef,
  ShareOptions,
  SheetButton,
  SheetTitle,
} from "./RecapSheet";

const DURATION_OPTIONS = ["24 hours", "2 days", "1 week"] as const;
const SNAP_POINTS = ["78%"];

interface Props {
  ref: Ref<RecapSheetRef>;
  photos: PhotoCard[];
  safeBottom: number;
  onStart: () => void;
}

export function StartRecapSheet({ ref, photos, safeBottom, onStart }: Props) {
  const sheetRef = useRef<BottomSheetModal>(null);
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedDuration, setSelectedDuration] = useState(0);

  useImperativeHandle(ref, () => ({
    open: () => {
      setStep(1);
      setSelectedDuration(0);
      sheetRef.current?.present();
    },
  }));

  return (
    <RecapSheet
      sheetRef={sheetRef}
      safeBottom={safeBottom}
      snapPoints={SNAP_POINTS}
      onDismiss={() => setStep(1)}
      showClose={step === 1}
    >
      {step === 1 ? (
        <>
          <SheetTitle>Directly start a Recap</SheetTitle>
          <PolaroidStack photos={photos} variant="mini" />
          <DurationPicker
            options={DURATION_OPTIONS}
            selectedIndex={selectedDuration}
            onSelect={setSelectedDuration}
          />
          <SheetButton label="Continue" onPress={() => setStep(2)} />
        </>
      ) : (
        <>
          <SheetTitle>Share it with your friends</SheetTitle>
          <PolaroidStack photos={photos} variant="mini" />
          <ShareOptions />
          <SheetButton label="Start Recap" onPress={onStart} />
        </>
      )}
    </RecapSheet>
  );
}
