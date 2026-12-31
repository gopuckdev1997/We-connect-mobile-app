import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { ChevronRight, User, UserPen } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PrimaryButton } from "@/common/PrimaryButton";
import { useMyWorkerProfile } from "@/common/useMyWorkerProfile";
import { useFireBaseStore } from "@/store/useFireBaseStore";

const STATUS_LABELS = {
  PENDING: "Waiting for approval",
  APPROVED: "Verified worker",
  REJECTED: "Not approved",
  SUSPENDED: "Suspended",
};

export default function AccountScreen() {
  const router = useRouter();
  const { accessToken, clearSession } = useFireBaseStore();
  const { profile } = useMyWorkerProfile();

  const handleLogOut = async () => {
    await clearSession();
    router.replace("/");
  };

  return (
    <SafeAreaView
      className="flex-1 bg-surface-background"
      edges={["top", "left", "right"]}
    >
      <ScrollView contentContainerClassName="flex-grow px-6 pb-6 pt-6">
        <Text className="mb-6 font-sans-extrabold text-[24px] text-slate-900">
          My Account
        </Text>

        {accessToken ? (
          <>
            <View className="mb-4 flex-row items-center rounded-2xl border border-surface-border bg-surface-card p-4">
              <View className="mr-4 h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-brand-50">
                {profile?.profileImage ? (
                  <Image
                    source={{ uri: profile.profileImage }}
                    className="h-16 w-16"
                    resizeMode="cover"
                  />
                ) : (
                  <User size={28} color="#2D5A43" />
                )}
              </View>
              <View className="flex-1">
                <Text className="font-sans-bold text-[18px] text-slate-900">
                  {profile?.fullName ?? "Welcome"}
                </Text>
                {profile ? (
                  <Text className="mt-1 font-sans text-[13px] text-slate-500">
                    {STATUS_LABELS[profile.verificationStatus]}
                  </Text>
                ) : null}
              </View>
            </View>

            {profile ? (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => router.push("/(worker)/edit-profile")}
                className="flex-row items-center rounded-2xl border border-surface-border bg-surface-card p-4"
              >
                <UserPen size={20} color="#2D5A43" />
                <Text className="ml-4 flex-1 font-sans-semibold text-[15px] text-slate-900">
                  Edit Profile
                </Text>
                <ChevronRight size={20} color="#839286" />
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => void handleLogOut()}
              className="mt-auto h-14 items-center justify-center rounded-2xl border border-slate-200 bg-white"
            >
              <Text className="font-sans-bold text-[16px] text-slate-900">
                Log Out
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <PrimaryButton
            title="Log In or Sign Up"
            onPress={() => router.replace("/")}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
