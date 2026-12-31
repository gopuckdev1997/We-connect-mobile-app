import type { ComponentType } from "react";
import {
  Car,
  Hammer,
  HelpCircle,
  Paintbrush,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react-native";

// Keys are the `icon` values seeded in the backend's prisma/seed.ts.
const ICON_MAP: Record<string, ComponentType<any>> = {
  "pipe-wrench": Wrench,
  flash: Zap,
  hammer: Hammer,
  "format-paint": Paintbrush,
  broom: Sparkles,
  drizzle: Car,
};

export const getCategoryIcon = (icon: string) => ICON_MAP[icon] ?? HelpCircle;
