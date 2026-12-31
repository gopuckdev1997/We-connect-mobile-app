import { Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ConnectionsScreen() {
  return (
    <SafeAreaView className="flex-1 items-center justify-center bg-surface-background px-8">
      <Text className="font-sans-bold text-[18px] text-slate-900">
        Connections
      </Text>
      <Text className="mt-2 text-center font-sans text-[13px] text-slate-500">
        Your customer connections will show up here once you start accepting
        jobs.
      </Text>
    </SafeAreaView>
  );
}
