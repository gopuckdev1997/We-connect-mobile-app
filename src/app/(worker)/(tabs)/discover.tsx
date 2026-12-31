import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { Info } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { api } from "@/app/service/api-base";
import { getCategoryIcon } from "@/common/categoryIcons";
import { WorkerDashboard } from "@/common/WorkerDashboard";
import { useFireBaseStore } from "@/store/useFireBaseStore";

interface Category {
  id: number;
  displayName: string;
  icon: string;
  color: string;
}

export default function DiscoverScreen() {
  const isWorker = useFireBaseStore((state) => state.workerId !== null);
  return isWorker ? <WorkerDashboard /> : <BrowseCategories />;
}

function BrowseCategories() {
  const isGuest = useFireBaseStore((state) => !state.accessToken);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setHasError(false);
      api
        .get<{ category: Category[] }>("/workers/categories")
        .then(({ category }) => setCategories(category))
        .catch(() => setHasError(true))
        .finally(() => setIsLoading(false));
    }, [])
  );

  return (
    <SafeAreaView
      className="flex-1 bg-surface-background"
      edges={["top", "left", "right"]}
    >
      {isGuest ? (
        <View className="flex-row items-center gap-3 bg-lite-100 px-6 py-3">
          <Info size={18} color="#D97706" />
          <Text className="flex-1 font-sans-bold text-[13px] text-lite-200">
            Browsing in Guest Mode. Login to connect with helpers.
          </Text>
        </View>
      ) : null}

      <ScrollView contentContainerClassName="px-6 pb-8 pt-6">
        <Text className="font-sans-extrabold text-[24px] text-slate-900">
          Find local helpers
        </Text>

        <Text className="mb-4 mt-8 font-sans-bold text-[16px] text-slate-900">
          Top Local Specialties
        </Text>
        {isLoading ? (
          <ActivityIndicator color="#2D5A43" />
        ) : hasError ? (
          <Text className="font-sans text-[14px] text-slate-500">
            Could not load categories. Check that the backend is running.
          </Text>
        ) : (
          <View className="flex-row flex-wrap justify-between gap-y-3">
            {categories.map((category) => {
              const Icon = getCategoryIcon(category.icon);
              return (
                <View
                  key={category.id}
                  className="w-[31%] items-center rounded-2xl border border-surface-border bg-surface-card px-2 py-4"
                >
                  <View className="mb-2 h-11 w-11 items-center justify-center rounded-full bg-brand-50">
                    <Icon size={20} color="#2D5A43" />
                  </View>
                  <Text
                    numberOfLines={2}
                    className="text-center font-sans-semibold text-[12px] text-slate-900"
                  >
                    {category.displayName}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
