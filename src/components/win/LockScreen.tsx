"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, KeyRound, Lock, LogOut, ShieldCheck, Unlock } from "lucide-react";
import { useRouter } from "next/navigation";
import { api, errMsg } from "@/lib/client";
import { APP_NAME, DEFAULT_LOGO, SUPPORT_PERSON, SUPPORT_PHONE } from "@/lib/constants";
import { useAuth } from "@/components/auth/AuthProvider";
import { useScreenBg } from "@/lib/useScreenBg";

/** مدة الخمول قبل القفل التلقائي (5 دقائق) */
const IDLE_MS = 5 * 60 * 1000;
/** موضع التخزين: هل القفل التلقائي مفعّل */
const AUTO_LOCK_KEY = "fatora.lock.auto";

/**
 * شاشة قفل البرنامج:
 * - تلقائي بعد 5 دقائق خمول (يمكن إيقافه من أسفل الشاشة)
 * - يدوي بـ Ctrl+L أو من زر في شريط المهام
 * - لا تُغلق الجلسة: فقط تطلب كلمة السر مرة أخرى للمتابعة
 */
export function LockScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [locked, setLocked] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [autoLock, setAutoLock] = useState(true);
  const [lastActivity, setLastActivity] = useState(0);
  const [show, setShow] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // خلفية شاشة القفل (تُضبط من الإعدادات ← الشعار والخلفية)
  const lockBg = useScreenBg("lock");

  // قراءة الإعداد المحفوظ + بدء عدّاد الخمول
  useEffect(() => {
    const id = setTimeout(() => {
      setLastActivity(Date.now());
      try {
        setAutoLock(localStorage.getItem(AUTO_LOCK_KEY) !== "0");
      } catch {
        /* ignore */
      }
    }, 0);
    return () => clearTimeout(id);
  }, []);

  /** القفل */
  const lock = useCallback(() => {
    setLocked(true);
    setPassword("");
    setError("");
    setTimeout(() => {
      setShow(true);
      inputRef.current?.focus();
    }, 30);
  }, []);

  /** إلغاء القفل بعد التحقق */
  const unlock = async () => {
    if (!password) {
      setError("مطلوب إدخال كلمة المرور للمتابعة");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const r = await api<{ ok: boolean; error?: string }>("/api/auth/verify", {
        method: "POST",
        json: { password, username: user?.username || "" },
      });
      if (!r.ok) {
        setError(r.error || "كلمة المرور غير صحيحة");
        setPassword("");
        setTimeout(() => inputRef.current?.focus(), 40);
        return;
      }
      setShow(false);
      setTimeout(() => setLocked(false), 180);
      setPassword("");
      setLastActivity(Date.now());
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  // مراقبة الخمول + اختصار Ctrl+L
  useEffect(() => {
    const bump = () => setLastActivity(Date.now());
    const events = ["mousemove", "mousedown", "keydown", "wheel", "touchstart", "scroll"];
    events.forEach((e) => window.addEventListener(e, bump, { passive: true }));

    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l") {
        e.preventDefault();
        lock();
      }
    };
    window.addEventListener("keydown", onKey);

    const onLockEvent = () => lock();
    window.addEventListener("fatora:lock", onLockEvent);

    return () => {
      events.forEach((e) => window.removeEventListener(e, bump));
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("fatora:lock", onLockEvent);
    };
  }, [lock]);

  // مؤقت القفل التلقائي
  useEffect(() => {
    if (!autoLock || locked) return;
    const t = setInterval(() => {
      if (lastActivity && Date.now() - lastActivity >= IDLE_MS) lock();
    }, 15_000);
    return () => clearInterval(t);
  }, [autoLock, lastActivity, locked, lock]);

  const toggleAutoLock = () => {
    setAutoLock((v) => {
      const next = !v;
      try {
        localStorage.setItem(AUTO_LOCK_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  if (!locked) return null;

  return (
    <div
      className={`lock-overlay ${show ? "is-in" : ""} ${lockBg ? "has-bg" : ""}`}
      style={{
        backgroundImage: `linear-gradient(rgba(15,41,66,.28), rgba(15,41,66,.45)), url(${lockBg || "/images/login-bg.png"})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
      dir="rtl"
    >
      <div className="w-full max-w-[440px] overflow-hidden rounded-2xl border-2 border-[#c9d8ee] bg-white shadow-2xl">
        {/* رأس احترافي باللوجو */}
        <div className="bg-gradient-to-l from-[#164066] to-[#0f2942] px-6 py-5 text-center text-white">
          <div className="mx-auto mb-2 inline-flex items-center justify-center rounded-2xl bg-white/10 p-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={DEFAULT_LOGO} alt={APP_NAME} className="h-16 w-auto object-contain" />
          </div>
          <div className="text-[18px] font-black tracking-tight">{APP_NAME}</div>
          <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[11.5px] font-bold text-blue-100">
            <Lock className="h-3.5 w-3.5 text-amber-300" />
            الشاشة مقفولة مؤقتاً لحماية بياناتك
          </div>
        </div>

        <div className="space-y-4 p-6">
          {/* المستخدم الحالي */}
          {user?.name && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#0f2942] text-[14px] font-black text-white">
                  {user.name.trim().charAt(0)}
                </span>
                <div>
                  <div className="text-[13.5px] font-black text-slate-800">{user.name}</div>
                  <div className="text-[11px] font-bold text-slate-500">{user.roleLabel || user.role}</div>
                </div>
              </div>
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
            </div>
          )}

          {/* كلمة المرور */}
          <div>
            <label className="mb-1.5 block text-[12px] font-black text-slate-700">أدخل كلمة المرور للمتابعة</label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" strokeWidth={2.2} />
              <input
                ref={inputRef}
                type="password"
                autoComplete="current-password"
                className="h-11 w-full rounded-xl border-2 border-slate-200 bg-white pr-10 pl-3 text-[14px] font-bold text-slate-800 focus:border-[#0067c0] focus:outline-none"
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void unlock();
                }}
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] font-bold text-red-700">
              {error}
            </div>
          )}

          {/* الأزرار */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0067c0] px-4 text-[13.5px] font-black text-white hover:bg-[#0057a5] disabled:opacity-60"
              onClick={() => void unlock()}
              disabled={busy}
            >
              {busy ? <ShieldCheck className="h-4 w-4 animate-pulse" /> : <Unlock className="h-4 w-4" />}
              {busy ? "جاري التحقق…" : "فتح البرنامج"}
            </button>
            <button
              type="button"
              className="flex h-11 items-center justify-center gap-1.5 rounded-xl border-2 border-red-200 bg-red-50 px-4 text-[13px] font-black text-red-700 hover:bg-red-100"
              title="الخروج من الحساب"
              onClick={() => {
                void logout().then(() => router.push("/"));
              }}
            >
              <LogOut className="h-4 w-4" />
              خروج
            </button>
          </div>

          {/* القفل التلقائي */}
          <button
            type="button"
            className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[12px] font-bold text-slate-700 hover:bg-slate-100"
            onClick={toggleAutoLock}
          >
            <span className="flex items-center gap-2">
              <span className={`grid h-4 w-4 place-items-center rounded border ${autoLock ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300 bg-white"}`}>
                {autoLock && <CheckCircle2 className="h-3 w-3" />}
              </span>
              قفل تلقائي بعد 5 دقائق خمول
            </span>
            <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-black ${autoLock ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>
              {autoLock ? "مفعّل" : "متوقف"}
            </span>
          </button>

          <div className="border-t border-slate-100 pt-2 text-center text-[11px] font-bold text-slate-500">
            الدعم الفني: <b className="text-slate-700">{SUPPORT_PERSON}</b> — <b className="num text-slate-700">{SUPPORT_PHONE}</b>
            <span className="mx-1.5">•</span>
            <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-[10px]">Ctrl+L</kbd>
          </div>
        </div>
      </div>
    </div>
  );
}

/** طلب قفل الشاشة من أي مكان في البرنامج */
export function requestLock() {
  window.dispatchEvent(new Event("fatora:lock"));
}
