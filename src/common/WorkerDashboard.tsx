import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { User, ShieldAlert, Inbox } from "lucide-react-native";
import {
  useMyWorkerProfile,
  type WorkerEnquiry,
} from "@/common/useMyWorkerProfile";
import { PrimaryButton } from "@/common/PrimaryButton";

type FilterKey = "ALL" | "NEW" | "BOOKED";

// Small, dependency-free relative-time formatter — good enough for the
// "2 hrs ago" style timestamps used on enquiry cards.
function formatRelativeTime(dateString: string) {
  const diffMs = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

const STATUS_STYLES: Record<
  string,
  { border: string; bg: string; text: string }
> = {
  PENDING: {
    border: "border-lite-200/40",
    bg: "bg-lite-100",
    text: "text-lite-200",
  },
  ACCEPTED: {
    border: "border-brand-200",
    bg: "bg-brand-100",
    text: "text-brand-600",
  },
  REJECTED: {
    border: "border-slate-200",
    bg: "bg-slate-100",
    text: "text-slate-500",
  },
  COMPLETED: {
    border: "border-brand-200",
    bg: "bg-brand-100",
    text: "text-brand-700",
  },
};

function EnquiryCard({ enquiry }: { enquiry: WorkerEnquiry }) {
  const style = STATUS_STYLES[enquiry.enquiryStatus] ?? STATUS_STYLES.PENDING;

  return (
    <View
      className={`rounded-2xl border bg-white p-4 ${
        enquiry.enquiryStatus === "PENDING"
          ? "border-brand-500"
          : "border-slate-200"
      }`}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-1 flex-row items-center gap-2 pr-2">
          <View className="h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-slate-100">
            {enquiry.customer?.profileImage ? (
              <Image
                source={{ uri: enquiry.customer.profileImage }}
                className="h-9 w-9"
                resizeMode="cover"
              />
            ) : (
              <User size={16} color="#94A3B8" />
            )}
          </View>
          <Text
            className="flex-1 font-sans-bold text-[15px] text-slate-900"
            numberOfLines={1}
          >
            {enquiry.customer?.fullName ?? "Customer"}
          </Text>
        </View>
        <View
          className={`rounded-full border px-3 py-1 ${style.border} ${style.bg}`}
        >
          <Text className={`font-sans-bold text-[11px] ${style.text}`}>
            {enquiry.enquiryStatus}
          </Text>
        </View>
      </View>
      <Text
        className="mt-3 font-sans text-[13px] text-slate-600"
        numberOfLines={2}
      >
        {enquiry.enquiryMessage}
      </Text>
      <Text className="mt-3 font-sans text-[11px] text-slate-400">
        {formatRelativeTime(enquiry.createdAt)}
      </Text>
    </View>
  );
}

export function WorkerDashboard() {
  const { profile: worker, isLoading, reload } = useMyWorkerProfile();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filter, setFilter] = useState<FilterKey>("ALL");

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await reload();
    setIsRefreshing(false);
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-surface-background">
        <ActivityIndicator color="#2D5A43" />
      </SafeAreaView>
    );
  }

  if (!worker) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-surface-background px-8">
        <Text className="text-center font-sans-medium text-[14px] text-slate-500">
          Could not load your worker profile.
        </Text>
        <PrimaryButton
          title="Try Again"
          onPress={() => void reload()}
          className="mt-6"
        />
      </SafeAreaView>
    );
  }

  const enquiries = worker.enquiries;
  const filteredEnquiries = enquiries.filter((e) => {
    if (filter === "NEW") return e.enquiryStatus === "PENDING";
    if (filter === "BOOKED") return e.enquiryStatus === "ACCEPTED";
    return true;
  });

  const chips: { key: FilterKey; label: string }[] = [
    { key: "ALL", label: `All (${enquiries.length})` },
    { key: "NEW", label: `New Leads (${worker.stats.pendingCount})` },
    { key: "BOOKED", label: `Booked (${worker.stats.bookedCount})` },
  ];

  return (
    <SafeAreaView className="flex-1 bg-surface-background" edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void handleRefresh()}
          />
        }
      >
        <View className="flex-row items-center justify-between px-6 pt-4">
          <View>
            <Text className="font-sans-medium text-[13px] text-slate-500">
              Worker Workspace
            </Text>
            <Text className="font-sans-extrabold text-[24px] text-slate-900">
              My Leads &amp; Enquiries
            </Text>
          </View>
          <View className="h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100">
            {worker.profileImage ? (
              <Image
                source={{ uri: worker.profileImage }}
                className="h-14 w-14"
                resizeMode="cover"
              />
            ) : (
              <User size={24} color="#94A3B8" />
            )}
          </View>
        </View>

        {/* Verification status is a separate admin workflow — surfaced here
            as a read-only banner so the worker knows where they stand. */}
        {worker.verificationStatus === "PENDING" && (
          <View className="mx-6 mt-4 flex-row items-center gap-2 rounded-2xl border border-lite-200/40 bg-lite-100 px-4 py-3">
            <ShieldAlert size={18} color="#D97706" />
            <Text className="flex-1 font-sans-medium text-[12px] text-lite-200">
              Verification pending — our team is reviewing your profile.
            </Text>
          </View>
        )}
        {worker.verificationStatus === "REJECTED" && (
          <View className="mx-6 mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3">
            <Text className="font-sans-medium text-[12px] text-red-600">
              Your verification was rejected. Please contact support.
            </Text>
          </View>
        )}

        <View className="mx-6 mt-4 flex-row gap-3">
          <View className="flex-1 rounded-2xl border border-slate-200 bg-white p-4">
            <Text className="font-sans-medium text-[12px] text-slate-500">
              Pending Review
            </Text>
            <Text className="mt-1 font-sans-extrabold text-[22px] text-lite-200">
              {worker.stats.pendingCount} Leads
            </Text>
          </View>
          <View className="flex-1 rounded-2xl border border-slate-200 bg-white p-4">
            <Text className="font-sans-medium text-[12px] text-slate-500">
              Booked Jobs
            </Text>
            <Text className="mt-1 font-sans-extrabold text-[22px] text-brand-500">
              {worker.stats.bookedCount} Active
            </Text>
          </View>
        </View>

        <View className="mx-6 mt-4 flex-row gap-2">
          {chips.map((chip) => (
            <TouchableOpacity
              key={chip.key}
              activeOpacity={0.7}
              onPress={() => setFilter(chip.key)}
              className={`rounded-full border px-4 py-2 ${
                filter === chip.key
                  ? "border-brand-500 bg-brand-500"
                  : "border-slate-200 bg-white"
              }`}
            >
              <Text
                className={`font-sans-bold text-[13px] ${
                  filter === chip.key ? "text-white" : "text-slate-700"
                }`}
              >
                {chip.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View className="mx-6 mt-4 gap-3">
          {filteredEnquiries.length === 0 ? (
            <View className="items-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10">
              <Inbox size={28} color="#94A3B8" />
              <Text className="mt-3 font-sans-medium text-[13px] text-slate-500">
                No enquiries yet
              </Text>
              <Text className="mt-1 text-center font-sans text-[12px] text-slate-400">
                Once customers reach out for your services, their requests will
                show up here.
              </Text>
            </View>
          ) : (
            filteredEnquiries.map((enquiry) => (
              <EnquiryCard key={enquiry.id} enquiry={enquiry} />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
