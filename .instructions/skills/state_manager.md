# Skill: Zustand State Manager
- **Паттерн Slices:** Разделение стейта на `playerSlice`, `gameWorldSlice`, `settingsSlice`. Объединение в Bound Store.
- **Оптимизация:** Использование атомарных селекторов (`state => state.field`) и `useShallow` для массивов/объектов.
- **Persistence:** Middleware `persist` для localStorage. Обязательная проверка `isHydrated` для Next.js SSR.
- **Immer:** Использование `immer` middleware для мутативного обновления глубоко вложенных структур квестов.
