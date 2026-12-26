import PressableScale from "@/components/ui/pressable-scale";
import { Colors } from "@/constants/colors";
import { CARD_RADIUS } from "@/constants/layout";
import { Check, PencilSimple, X } from "phosphor-react-native";
import { PropsWithChildren, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";

function LabeledField({
  label,
  children,
}: PropsWithChildren<{ label: string }>) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

export function ReadOnlyField({
  label,
  value,
}: {
  label: string;
  value: string | undefined;
}) {
  return (
    <LabeledField label={label}>
      <View style={styles.row}>
        <Text style={styles.value}>{value}</Text>
      </View>
    </LabeledField>
  );
}

interface EditableFieldProps {
  label: string;
  value: string;
  /** Text shown when not editing. */
  displayValue: string;
  /** Resolves to whether the value was saved, which ends editing. */
  onSave: (value: string) => Promise<boolean>;
  inputProps?: TextInputProps;
}

export function EditableField({
  label,
  value,
  displayValue,
  onSave,
  inputProps,
}: EditableFieldProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);

  const startEditing = () => {
    setDraft(value);
    setEditing(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      if (await onSave(draft)) setEditing(false);
    } catch (error) {
      console.error(`Error saving ${label}:`, error);
    } finally {
      setSaving(false);
    }
  };

  if (!editing) {
    return (
      <LabeledField label={label}>
        <PressableScale style={styles.row} onPress={startEditing}>
          <Text style={styles.value}>{displayValue}</Text>
          <PencilSimple size={18} color={Colors.text.muted} />
        </PressableScale>
      </LabeledField>
    );
  }

  return (
    <LabeledField label={label}>
      <View style={styles.editRow}>
        <TextInput
          style={styles.input}
          value={draft}
          onChangeText={setDraft}
          placeholderTextColor={Colors.text.muted}
          selectionColor={Colors.text.primary}
          autoFocus
          {...inputProps}
        />
        <Animated.View entering={ZoomIn.duration(220)}>
          <PressableScale
            style={[styles.button, styles.saveButton]}
            pressedScale={0.88}
            accessibilityLabel="Save"
            onPress={save}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color={Colors.text.dark} />
            ) : (
              <Check size={20} color={Colors.text.dark} weight="bold" />
            )}
          </PressableScale>
        </Animated.View>
        <Animated.View entering={ZoomIn.duration(220).delay(50)}>
          <PressableScale
            style={[styles.button, styles.cancelButton]}
            pressedScale={0.88}
            accessibilityLabel="Cancel"
            onPress={() => setEditing(false)}
          >
            <X size={20} color={Colors.text.primary} weight="bold" />
          </PressableScale>
        </Animated.View>
      </View>
    </LabeledField>
  );
}

const field = {
  backgroundColor: Colors.background.card,
  borderRadius: CARD_RADIUS,
  borderWidth: 1,
  borderColor: Colors.border.subtle,
  paddingHorizontal: 18,
  height: 56,
} as const;

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: "100%",
  },
  label: {
    fontSize: 14,
    color: Colors.text.muted,
    marginBottom: 6,
    marginLeft: 4,
  },
  row: {
    ...field,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  value: {
    fontSize: 16,
    color: Colors.text.primary,
  },
  editRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: "100%",
  },
  input: {
    ...field,
    flex: 1,
    borderColor: Colors.border.strong,
    fontSize: 16,
    color: Colors.text.primary,
  },
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  saveButton: {
    backgroundColor: Colors.background.paper,
  },
  cancelButton: {
    backgroundColor: Colors.background.elevated,
  },
});
