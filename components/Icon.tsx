import {
  AlertTriangle, ArrowLeftRight, BookOpen, Car, Gauge, House, IdCard, Key, Library,
  List, RotateCw, Siren, Signpost, SquareParking, type LucideProps,
} from "lucide-react";
import type { IconName } from "@/lib/content";

const MAP = {
  key: Key,
  signpost: Signpost,
  roundabout: RotateCw,
  lanes: ArrowLeftRight,
  car: Car,
  alert: AlertTriangle,
  siren: Siren,
  parking: SquareParking,
  gauge: Gauge,
  book: BookOpen,
  id: IdCard,
  sources: Library,
  home: House,
  list: List,
} as const;

export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const C = MAP[name];
  return <C aria-hidden {...props} />;
}
