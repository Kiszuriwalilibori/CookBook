// "use client";

// import { useEffect } from "react";
// import { useFingerprintStore } from "@/stores";

// export function useFingerprint(): string {
//     const fingerprint = useFingerprintStore(s => s.fingerprint);
//     const getFingerprint = useFingerprintStore(s => s.getFingerprint);
//     const init = useFingerprintStore(s => s.init);

//     useEffect(() => {
//         init(); // Jednorazowa inicjalizacja po hydracji
//     }, [init]);

//     // Zwracamy to co jest w store (na serwerze będzie null → "")
//     return fingerprint || getFingerprint();
// }

"use client";

import { useEffect } from "react";
import { useFingerprintStore } from "@/stores";

export function useFingerprint(): string {
    const fingerprint = useFingerprintStore(s => s.fingerprint);
    const init = useFingerprintStore(s => s.init);

    useEffect(() => {
        init();
    }, [init]);

    return fingerprint ?? "";
}

// # CookBook — notatka techniczna: fingerprint i błąd hydracji React

// **Obszar:** `src/hooks/useFingerprint.ts`, `src/stores/useFingerprintsStore.ts`, `src/utils/fingerprint.ts`, `Comments`

// **Status:** Poprawka wprowadzona, problem z hydracją prawdopodobnie rozwiązany. Pozostają kwestie do weryfikacji.

// ## 1. Objawy

// Podczas renderowania strony przepisu pojawiał się błąd React:

// `Hydration failed because the server rendered HTML didn't match the client.`

// Problem ujawniał się w komponencie `Comments`. Serwer i przeglądarka generowały różne drzewo HTML.

// W komponencie znajdował się warunek:

// ```tsx
// const fingerprint = useFingerprint();

// if (!fingerprint) {
//     return null;
// }
// ```

// Jeżeli fingerprint był dostępny podczas pierwszego renderowania po stronie klienta, komponent `Comments` mógł wygenerować elementy HTML, których nie było w odpowiedzi serwera.

// ## 2. Przyczyna

// Problem wynikał ze sposobu działania hooka `useFingerprint()`.

// Poprzednia implementacja:

// ```ts
// export function useFingerprint(): string {
//     const fingerprint = useFingerprintStore(s => s.fingerprint);
//     const getFingerprint = useFingerprintStore(s => s.getFingerprint);
//     const init = useFingerprintStore(s => s.init);

//     useEffect(() => {
//         init();
//     }, [init]);

//     return fingerprint || getFingerprint();
// }
// ```

// Hook nie tylko odczytywał stan, ale również wywoływał `getFingerprint()` podczas renderowania.

// Metoda ta mogła wygenerować fingerprint i zmodyfikować Zustand store. W efekcie serwer i klient mogły zwrócić różne wartości już podczas pierwszego renderowania.

// Dodatkowo synchroniczna mutacja store podczas renderowania komponentu była niepożądana z punktu widzenia modelu renderowania React.

// ## 3. Wprowadzona poprawka

// Zmieniono `src/hooks/useFingerprint.ts` na:

// ```ts
// "use client";

// import { useEffect } from "react";
// import { useFingerprintStore } from "@/stores";

// export function useFingerprint(): string {
//     const fingerprint = useFingerprintStore(s => s.fingerprint);
//     const init = useFingerprintStore(s => s.init);

//     useEffect(() => {
//         init();
//     }, [init]);

//     return fingerprint ?? "";
// }
// ```

// ### Co się zmieniło?

// 1. Hook podczas renderowania wyłącznie odczytuje stan Zustand.
// 2. Zarówno SSR, jak i pierwszy render klienta zwracają pusty ciąg, jeśli fingerprint nie został jeszcze zainicjalizowany.
// 3. Generowanie fingerprintu następuje dopiero w `useEffect`, czyli po zamontowaniu komponentu po stronie klienta.
// 4. Po aktualizacji store React ponownie renderuje komponent.
// 5. `Comments` może wtedy wyświetlić swoją zawartość.

// Dzięki temu serwer i pierwszy render klienta powinny generować zgodną strukturę HTML.

// ## 4. Czy usunęliśmy dotychczasową funkcjonalność?

// Nie. Zmiana dotyczy momentu inicjalizacji, a nie samego mechanizmu fingerprintu.

// Nadal działa:

// - generowanie fingerprintu,
// - obliczanie jego skrótu,
// - zapisywanie wartości w Zustand store,
// - wykorzystywanie fingerprintu przez komponenty aplikacji.

// Metoda `init()` nadal wykonuje generowanie fingerprintu:

// ```ts
// init: () => {
//     if (typeof window === "undefined") return;

//     const state = get();
//     if (state.initialized && state.fingerprint) return;

//     const raw = generateDeviceFingerprint();
//     const hash = hashFingerprint(raw);

//     set({ fingerprint: hash, initialized: true });
// },
// ```

// Usunięto jedynie potrzebę wywoływania `getFingerprint()` synchronicznie podczas renderowania hooka.

// ## 5. Do czego służy fingerprint?

// Zgodnie z komentarzem w `src/utils/fingerprint.ts`, fingerprint służy do rozpoznawania przeglądarki/urządzenia, przede wszystkim w mechanizmie ograniczania wielokrotnego oceniania.

// Generowanie wykorzystuje m.in.:

// - userAgent,
// - język i platformę,
// - parametry sprzętowe,
// - rozmiar ekranu i pixel ratio,
// - strefę czasową,
// - dostępność wybranych mechanizmów przeglądarki,
// - Canvas,
// - WebGL.

// Algorytm generowania nie był przedmiotem tej poprawki i nie powinien być zmieniany przy dalszym porządkowaniu hooka.

// ## 6. Rzeczy do sprawdzenia później

// ### A. Wykorzystanie `getFingerprint()`

// Należy wyszukać wszystkie odwołania do `getFingerprint()` w repozytorium.

// Jeżeli okaże się, że metoda jest używana wyłącznie przez starą implementację hooka, można rozważyć jej usunięcie z:

// - interfejsu `FingerprintState`,
// - implementacji `useFingerprintStore`.

// Nie należy przy tym usuwać `init()`, generowania fingerprintu ani zmieniać algorytmu.

// **Ważne:** najpierw sprawdzić wszystkie użycia, dopiero potem usuwać.

// ### B. `skipHydration: true` w Zustand persist

// W `src/stores/useFingerprintsStore.ts` znajduje się:

// ```ts
// {
//     name: "fingerprint_v2",
//     storage: createJSONStorage(() => localStorage),
//     skipHydration: true,
// }
// ```

// `skipHydration: true` wyłącza automatyczne odtwarzanie stanu z `localStorage`.

// Nie znaleziono dotąd jawnego wywołania `rehydrate()`.

// Może to oznaczać, że zapisany fingerprint nie jest odczytywany przy ponownym uruchomieniu aplikacji, a `init()` generuje go ponownie.

// Nie musi to oznaczać błędu funkcjonalnego — fingerprint jest wyliczany z cech przeglądarki, więc w typowych warunkach powinien być powtarzalny. Warto jednak zweryfikować, czy persistence działa zgodnie z zamierzeniem.

// **Nie łączyć tej analizy z usuwaniem `getFingerprint()`** — to osobny temat.

// ### C. Testy

// Po poprawce warto sprawdzić:

// - czy błąd hydracji nie wraca,
// - czy `Comments` pojawia się po inicjalizacji fingerprintu,
// - czy komponenty wykorzystujące fingerprint nadal działają,
// - czy fingerprint jest dostępny po odświeżeniu strony,
// - czy nie występują problemy z podwójną inicjalizacją w React Strict Mode.

// ## 7. Kolejność dalszych prac

// 1. Wyszukać wszystkie użycia `getFingerprint()`.
// 2. Jeśli metoda jest zbędna, usunąć ją z store.
// 3. Uruchomić testy i sprawdzić działanie komponentów korzystających z fingerprintu.
