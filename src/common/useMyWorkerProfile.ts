import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { api } from "@/app/service/api-base";
import { useFireBaseStore } from "@/store/useFireBaseStore";

export interface WorkerEnquiry {
  id: number;
  enquiryMessage: string;
  enquiryStatus: "PENDING" | "ACCEPTED" | "REJECTED" | "COMPLETED";
  createdAt: string;
  customer: { fullName: string; profileImage: string | null };
}

export interface MyWorkerProfile {
  id: number;
  fullName: string;
  profileImage: string | null;
  verificationStatus: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  stats: { pendingCount: number; bookedCount: number; totalEnquiries: number };
  enquiries: WorkerEnquiry[];
}

// Loads the logged-in worker's own profile each time the screen gets focus.
// `profile` stays null for guests and customers, who have no worker id.
export const useMyWorkerProfile = () => {
  const workerId = useFireBaseStore((state) => state.workerId);
  const [profile, setProfile] = useState<MyWorkerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(workerId !== null);
  const [hasError, setHasError] = useState(false);

  const load = useCallback(async () => {
    if (workerId === null) {
      setProfile(null);
      setIsLoading(false);
      return;
    }
    setHasError(false);
    try {
      setProfile(await api.get<MyWorkerProfile>(`/workers/${workerId}`));
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [workerId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  return { profile, isLoading, hasError, reload: load };
};
