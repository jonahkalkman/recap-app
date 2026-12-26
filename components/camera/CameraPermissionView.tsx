import Button from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import { Camera } from "phosphor-react-native";
import { StyleSheet, View } from "react-native";

type Props = {
  onRequestPermission: () => void;
};

export default function CameraPermissionView({
  onRequestPermission,
}: Readonly<Props>) {
  return (
    <View style={styles.container}>
      <EmptyState
        icon={Camera}
        title="Allow camera access"
        subtitle="To capture moments for your recap, Recap needs access to your camera."
      />
      <Button title="Allow Camera" onPress={onRequestPermission} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 32,
  },
});
