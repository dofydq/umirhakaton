import type { LucideIcon } from 'lucide-react';

export interface AppToastInput {
  title: string;
  description: string;
  icon: LucideIcon;
  duration?: number;
}

export interface AppToast extends AppToastInput {
  id: string;
  duration: number;
  kicker: string;
  accentBgClass: string;
  accentBorderClass: string;
  accentTextClass: string;
  progressClass: string;
}

type ToastListener = (toasts: AppToast[]) => void;

let toasts: AppToast[] = [];
const listeners = new Set<ToastListener>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();

const emit = () => {
  listeners.forEach((listener) => listener(toasts));
};

const buildToast = (toast: AppToastInput): AppToast => ({
  id: crypto.randomUUID(),
  duration: toast.duration ?? 4200,
  title: toast.title,
  description: toast.description,
  icon: toast.icon,
  kicker: 'Secure Notification',
  accentBgClass: 'bg-blue-500/10',
  accentBorderClass: 'border-blue-500/20',
  accentTextClass: 'text-blue-400',
  progressClass: 'bg-blue-500',
});

export const pushToast = (toast: AppToastInput) => {
  const nextToast = buildToast(toast);
  toasts = [nextToast, ...toasts].slice(0, 4);
  emit();

  const timer = setTimeout(() => {
    removeToast(nextToast.id);
  }, nextToast.duration);

  timers.set(nextToast.id, timer);
};

export const removeToast = (id: string) => {
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }

  toasts = toasts.filter((toast) => toast.id !== id);
  emit();
};

export const subscribeToToasts = (listener: ToastListener) => {
  listeners.add(listener);
  listener(toasts);

  return () => {
    listeners.delete(listener);
  };
};
