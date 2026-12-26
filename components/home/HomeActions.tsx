import { Colors } from "@/constants/colors";
import {
  ArrowRight,
  CalendarBlank,
  Lightning,
  UsersThree,
} from "phosphor-react-native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
  onStartRecap: () => void;
  onPlanRecap: () => void;
  onJoinRecap: () => void;
}

export default function HomeActions({
  onStartRecap,
  onPlanRecap,
  onJoinRecap,
}: Props) {
  return (
    <View style={styles.actions}>
      <TouchableOpacity
        style={styles.primaryButton}
        activeOpacity={0.85}
        onPress={onStartRecap}
      >
        <View style={styles.buttonLeft}>
          <Lightning size={20} color={Colors.background.primary} weight="fill" />
          <Text style={styles.primaryButtonText}>Directly start a Recap</Text>
        </View>
        <ArrowRight size={20} color={Colors.background.primary} />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        activeOpacity={0.7}
        onPress={onPlanRecap}
      >
        <View style={styles.buttonLeft}>
          <CalendarBlank size={20} color={Colors.text.primary} />
          <Text style={styles.secondaryButtonText}>Plan a Recap for later</Text>
        </View>
        <ArrowRight size={20} color={Colors.text.primary} />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        activeOpacity={0.7}
        onPress={onJoinRecap}
      >
        <View style={styles.buttonLeft}>
          <UsersThree size={20} color={Colors.text.primary} />
          <Text style={styles.secondaryButtonText}>Join an existing Recap</Text>
        </View>
        <ArrowRight size={20} color={Colors.text.primary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    width: "100%",
    gap: 20,
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.background.white,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: Colors.background.primary,
    height: 56,
    paddingHorizontal: 24,
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.background.primary,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    height: 56,
    paddingHorizontal: 24,
  },
  buttonLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: "500",
    color: Colors.background.primary,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: "500",
    color: Colors.text.primary,
  },
});
