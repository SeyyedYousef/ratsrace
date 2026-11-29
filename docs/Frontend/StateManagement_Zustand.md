# 🧠 معماری مدیریت وضعیت در کلاینت با Zustand (Frontend State Store v2.0)

**وضعیت:** ✅ نهایی و اصلاح‌شده (در لایه `src/entities/user/model/` مطابق استاندارد FSD)  
**وابستگی‌ها:** [[Index]] | [[TechStack]] | [[Screen_01_Mining_Home]]

## ۷. اصلاحیه استور فرانت‌اند با Zustand (حذف باگ‌های محاسباتی و امنیتی)

برخلاف کد اولیه که موجودی را در `localStorage` ذخیره می‌کرد و به ازای هر تپ فقط `+1` اضافه می‌کرد، استور جدید در لایه `src/entities/user/model/useUserStore.ts` فقط تنظیمات ظاهری را در `localStorage` نگه می‌دارد و تپ‌ها را در یک بافر مجزا جمع‌آوری می‌کند:

```typescript
import { create } from 'zustand';

interface UserGameState {
  balance: number;
  lifetimeBalance: number;
  energy: number;
  maxEnergy: number;
  rechargeRate: number;
  pph: number;
  currentLevel: number;
  baseTapPower: number;
  multitapBonus: number;
  skinCritMultiplier: number;
  turboActiveUntil: number;
  pendingTapsCount: number;

  // محاسبه دقیق ارزش هر تپ بر اساس لول، مالتی‌تپ، اسکین و توربو
  getEffectiveTapValue: () => number;
  registerTap: (fingerCount: number) => boolean;
  tickEnergyRegen: () => void;
  reconcileWithServer: (serverPayload: {
    balance: number;
    lifetimeBalance: number;
    energy: number;
    level: number;
  }) => void;
}

export const useUserStore = create<UserGameState>((set, get) => ({
  balance: 0,
  lifetimeBalance: 0,
  energy: 1000,
  maxEnergy: 1000,
  rechargeRate: 2,
  pph: 0,
  currentLevel: 1,
  baseTapPower: 1,
  multitapBonus: 0,
  skinCritMultiplier: 1.0,
  turboActiveUntil: 0,
  pendingTapsCount: 0,

  getEffectiveTapValue: () => {
    const s = get();
    const isTurbo = Date.now() < s.turboActiveUntil;
    const rawTap = Math.round((s.baseTapPower + s.multitapBonus) * s.skinCritMultiplier);
    return isTurbo ? rawTap * 5 : rawTap;
  },

  registerTap: (fingerCount: number) => {
    const s = get();
    const validFingers = Math.min(Math.max(1, fingerCount), 5);
    const isTurbo = Date.now() < s.turboActiveUntil;
    const singleTapVal = s.getEffectiveTapValue();
    const totalEnergyCost = isTurbo ? 0 : validFingers * (s.baseTapPower + s.multitapBonus);

    if (!isTurbo && s.energy < totalEnergyCost) {
      return false; // انرژی کافی نیست -> تریگر ویبره خطا
    }

    const totalEarned = validFingers * singleTapVal;
    set({
      balance: s.balance + totalEarned,
      lifetimeBalance: s.lifetimeBalance + totalEarned,
      energy: isTurbo ? s.energy : s.energy - totalEnergyCost,
      pendingTapsCount: s.pendingTapsCount + validFingers,
    });
    return true;
  },

  tickEnergyRegen: () => {
    const s = get();
    if (s.energy >= s.maxEnergy) return;
    set({ energy: Math.min(s.maxEnergy, s.energy + s.rechargeRate) });
  },

  reconcileWithServer: (serverPayload) =>
    set({
      balance: serverPayload.balance,
      lifetimeBalance: serverPayload.lifetimeBalance,
      energy: serverPayload.energy,
      currentLevel: serverPayload.level,
      pendingTapsCount: 0,
    }),
}));
```

