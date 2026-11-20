import React from "react";
import {
  ShieldCheck,
  RefreshCw,
  Smartphone,
  KeyRound,
  Lock,
} from "lucide-react";

interface FeatureCardItem {
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  bgColor: string;
  borderColor: string;
  title: string;
  description: string;
}

const FEATURES: FeatureCardItem[] = [
  {
    icon: ShieldCheck,
    iconColor: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/20",
    title: "Email Verification & Anti-Enumeration",
    description:
      "Crypto-secure sha256 tokens with TTL expirations. Constant-response time design protects user privacy.",
  },
  {
    icon: RefreshCw,
    iconColor: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/20",
    title: "Silent Token Rotation Interceptor",
    description:
      "Access token in-memory to prevent XSS. Centralized HTTP client automatically catches 401s and refreshes sessions.",
  },
  {
    icon: Smartphone,
    iconColor: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/20",
    title: "Multi-Device Session Manager",
    description:
      "Track active sessions across IP and devices in MongoDB. Remotely terminate compromised devices or logout-all.",
  },
  {
    icon: KeyRound,
    iconColor: "text-amber-600 dark:text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/20",
    title: "OAuth 2.0 (Google & GitHub)",
    description:
      "Unified identity provisioning, account linking, CSRF state verification cookies, and lockout protection.",
  },
  {
    icon: Lock,
    iconColor: "text-rose-600 dark:text-rose-400",
    bgColor: "bg-rose-500/10",
    borderColor: "border-rose-500/20",
    title: "Hardened Password Policy",
    description:
      "Enforces complexity and guards against Bcrypt's 72-byte truncation limit on registration and reset.",
  },
  {
    icon: ShieldCheck,
    iconColor: "text-teal-600 dark:text-teal-400",
    bgColor: "bg-teal-500/10",
    borderColor: "border-teal-500/20",
    title: "Modular lib/api Architecture",
    description:
      "Clean separation of concerns with typed endpoints, DRY client engine, and shared Zod schemas.",
  },
];

/**
 * FeaturesGrid Component
 * 
 * Responsive 3-column architecture highlights detailing platform security,
 * session management, authentication tokens, and infrastructure engineering.
 */
export function FeaturesGrid() {
  return (
    <div className="mt-24 grid sm:grid-cols-2 lg:grid-cols-3 gap-5 text-left w-full">
      {FEATURES.map((feature) => {
        const Icon = feature.icon;
        return (
          <div
            key={feature.title}
            className="p-5 rounded-2xl bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors shadow-xs"
          >
            <div
              className={`h-10 w-10 rounded-xl ${feature.bgColor} border ${feature.borderColor} flex items-center justify-center ${feature.iconColor} mb-4`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-zinc-900 dark:text-white">
              {feature.title}
            </h3>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {feature.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
