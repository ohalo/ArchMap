import {
  Activity, ArrowRight, ArrowUpRight, BookOpen, Boxes, BrainCircuit, Calendar,
  Check, ChevronDown, ChevronRight, Circle, CircleDot, Clock, Command, Compass,
  Cpu, Database, ExternalLink, FileText, Filter, GitBranch, Github, HardDrive,
  Info, KeyRound, Layers, Lightbulb, ListFilter, Lock, Map, Menu, Network, Radio,
  Rss, Scale, Search, Shield, ShieldAlert, SlidersHorizontal, Sparkles, Star,
  TrendingUp, Wrench, X, Zap, Waypoints,
  type LucideIcon,
} from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  Activity, ArrowRight, ArrowUpRight, BookOpen, Boxes, BrainCircuit, Calendar,
  Check, ChevronDown, ChevronRight, Circle, CircleDot, Clock, Command, Compass,
  Cpu, Database, ExternalLink, FileText, Filter, GitBranch, Github, HardDrive,
  Info, KeyRound, Layers, Lightbulb, ListFilter, Lock, Map, Menu, Network, Radio,
  Rss, Scale, Search, Shield, ShieldAlert, SlidersHorizontal, Sparkles, Star,
  TrendingUp, Wrench, X, Zap, Waypoints,
};

export function Icon({ name, ...props }: { name: string } & React.ComponentProps<LucideIcon>) {
  const Cmp = icons[name] ?? Circle;
  return <Cmp {...props} />;
}
