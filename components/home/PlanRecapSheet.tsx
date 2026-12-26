import Button from "@/components/ui/button";
import { Colors } from "@/constants/colors";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import DateTimePicker from "@react-native-community/datetimepicker";
import { ArrowRight, CalendarDots, PencilSimple } from "phosphor-react-native";
import { ReactNode, Ref, useImperativeHandle, useRef, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import PolaroidStack, { PhotoCard } from "./PolaroidStack";
import {
  DurationPicker,
  RecapNameInput,
  RecapSheet,
  RecapSheetRef,
  ShareOptions,
  SheetStep,
  SheetTitle,
} from "./RecapSheet";

const DURATION_OPTIONS = ["24 hours", "2 days", "1 week"] as const;

function makeTomorrow() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(12, 0, 0, 0);
  return date;
}

function formatPlanDate(date: Date, options?: Intl.DateTimeFormatOptions) {
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...options,
  });
}

function SummaryChip({ icon, children }: { icon: ReactNode; children: string }) {
  return (
    <View style={styles.chip}>
      {icon}
      <Text style={styles.chipText}>{children}</Text>
    </View>
  );
}

interface Props {
  ref: Ref<RecapSheetRef>;
  photos: PhotoCard[];
  safeBottom: number;
  onSchedule: () => void;
}

export function PlanRecapSheet({ ref, photos, safeBottom, onSchedule }: Props) {
  const sheetRef = useRef<BottomSheetModal>(null);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [name, setName] = useState("");
  const [date, setDate] = useState(makeTomorrow);
  const [selectedDuration, setSelectedDuration] = useState(0);
  const hasName = name.trim().length > 0;

  const reset = () => {
    setStep(1);
    setName("");
    setDate(makeTomorrow());
    setSelectedDuration(0);
  };

  useImperativeHandle(ref, () => ({
    open: () => {
      reset();
      sheetRef.current?.present();
    },
  }));

  const nameChip = (
    <SummaryChip icon={<PencilSimple size={16} color={Colors.text.secondary} />}>
      {name}
    </SummaryChip>
  );
  const dateChip = (label: string) => (
    <SummaryChip icon={<CalendarDots size={16} color={Colors.text.secondary} />}>
      {label}
    </SummaryChip>
  );

  return (
    <RecapSheet
      sheetRef={sheetRef}
      safeBottom={safeBottom}
      onDismiss={reset}
      showClose={step === 1}
    >
      {step === 1 && (
        <SheetStep>
          <SheetTitle>Name your Recap</SheetTitle>
          <PolaroidStack photos={photos} />
          <RecapNameInput
            value={name}
            onChangeText={setName}
            autoFocus
            onSubmitEditing={() => {
              if (hasName) setStep(2);
            }}
          />
          <Button
            iconRight={ArrowRight}
            title="Continue"
            onPress={() => setStep(2)}
            disabled={!hasName}
          />
        </SheetStep>
      )}

      {step === 2 && (
        <SheetStep>
          <SheetTitle>When should it start?</SheetTitle>
          {nameChip}
          <View style={styles.datePicker}>
            <DateTimePicker
              value={date}
              mode="datetime"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              minimumDate={new Date()}
              onChange={(_event, newDate) => {
                if (newDate) setDate(newDate);
              }}
              themeVariant="dark"
              textColor={Colors.text.primary}
            />
          </View>
          <Button
            iconRight={ArrowRight}
            title="Continue"
            onPress={() => setStep(3)}
          />
        </SheetStep>
      )}

      {step === 3 && (
        <SheetStep>
          <SheetTitle>How long should it last?</SheetTitle>
          <View style={styles.summary}>
            {nameChip}
            {dateChip(
              formatPlanDate(date, { hour: "numeric", minute: "2-digit" }),
            )}
          </View>
          <PolaroidStack photos={photos} />
          <DurationPicker
            options={DURATION_OPTIONS}
            selectedIndex={selectedDuration}
            onSelect={setSelectedDuration}
          />
          <Button
            iconRight={ArrowRight}
            title="Continue"
            onPress={() => setStep(4)}
          />
        </SheetStep>
      )}

      {step === 4 && (
        <SheetStep>
          <SheetTitle>Share it with your friends</SheetTitle>
          <View style={styles.summary}>
            {nameChip}
            {dateChip(
              `${formatPlanDate(date)} · ${DURATION_OPTIONS[selectedDuration]}`,
            )}
          </View>
          <PolaroidStack photos={photos} />
          <ShareOptions />
          <Button
            iconRight={ArrowRight}
            title="Schedule Recap"
            onPress={onSchedule}
          />
        </SheetStep>
      )}
    </RecapSheet>
  );
}

const styles = StyleSheet.create({
  datePicker: {
    alignItems: "center",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.glass.control,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "500",
    color: Colors.text.secondary,
  },
  summary: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignSelf: "center",
    justifyContent: "center",
  },
});
