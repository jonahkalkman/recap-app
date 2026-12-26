import { Colors } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { PropsWithChildren, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from "react-native";

function LabeledField({ label, children }: PropsWithChildren<{ label: string }>) {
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
        <TouchableOpacity style={styles.row} onPress={startEditing}>
          <Text style={styles.value}>{displayValue}</Text>
          <Ionicons name="pencil" size={18} color={Colors.text.muted} />
        </TouchableOpacity>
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
          autoFocus
          {...inputProps}
        />
        <TouchableOpacity
          style={[styles.button, styles.saveButton]}
          onPress={save}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color={Colors.text.primary} />
          ) : (
            <Ionicons name="checkmark" size={20} color={Colors.text.primary} />
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={() => setEditing(false)}
        >
          <Ionicons name="close" size={20} color={Colors.text.mutedDark} />
        </TouchableOpacity>
      </View>
    </LabeledField>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: "100%",
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.text.muted,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.background.surfaceLight,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  value: {
    fontSize: 16,
    color: Colors.text.dark,
  },
  editRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: "100%",
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background.surfaceLight,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.text.dark,
  },
  button: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  saveButton: {
    backgroundColor: Colors.accent.primary,
  },
  cancelButton: {
    backgroundColor: Colors.background.surface,
  },
});
