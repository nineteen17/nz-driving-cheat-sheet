import {
  ArrowLeftRight, BookOpen, Car, Gauge, House, IdCard, Key, Library, List, Milestone,
  Moon, RotateCw, School, Siren, Signpost, SquareParking, TrafficCone, TrainFront, Users,
  type LucideProps,
} from "lucide-react";
import type { IconName } from "@/lib/content";

const MAP = {
  key: Key, signpost: Signpost, roundabout: RotateCw, lanes: ArrowLeftRight, road: Milestone,
  car: Car, school: School, people: Users, bridge: TrainFront, siren: Siren, moon: Moon,
  parking: SquareParking, signs: TrafficCone, gauge: Gauge, book: BookOpen, id: IdCard,
  sources: Library, home: House, list: List,
} as const;

export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const C = MAP[name];
  return <C aria-hidden {...props} />;
}
