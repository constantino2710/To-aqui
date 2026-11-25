import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import type { TemaId } from '@/constants/theme';

/** Claro ou escuro (vale para o estilo Padrão; o VC é sempre claro). */
export type ThemeMode = 'light' | 'dark';
/** Estilo de cores: Padrão (sálvia, claro/escuro) ou VC (violeta). */
export type EstiloTema = 'padrao' | 'vc';

type ThemePreference = {
  /** Esquema efetivo (claro/escuro): barra de status, mapas, avatares. */
  mode: ThemeMode;
  /** Claro/escuro escolhido para o estilo Padrão. */
  modoPadrao: ThemeMode;
  estilo: EstiloTema;
  /** Tema efetivo: 'light' | 'dark' (Padrão) ou 'vc'. */
  tema: TemaId;
  setMode: (mode: ThemeMode) => void;
  setEstilo: (estilo: EstiloTema) => void;
};

const STORAGE_KEY = '@to-aqui/theme-mode';
const STORAGE_KEY_ESTILO = '@to-aqui/theme-estilo';
const ThemePreferenceContext = createContext<ThemePreference>({
  mode: 'light',
  modoPadrao: 'light',
  estilo: 'padrao',
  tema: 'light',
  setMode: () => {},
  setEstilo: () => {},
});

export function ThemePreferenceProvider({ children }: PropsWithChildren) {
  // Claro é o padrão deliberado do design system, independentemente do sistema.
  const [modoPadrao, setModoPadrao] = useState<ThemeMode>('light');
  const [estilo, setEstiloState] = useState<EstiloTema>('padrao');

  useEffect(() => {
    AsyncStorage.multiGet([STORAGE_KEY, STORAGE_KEY_ESTILO]).then(([[, modo], [, est]]) => {
      if (modo === 'light' || modo === 'dark') setModoPadrao(modo);
      if (est === 'padrao' || est === 'vc') setEstiloState(est);
    });
  }, []);

  const value = useMemo<ThemePreference>(() => {
    const tema: TemaId = estilo === 'vc' ? 'vc' : modoPadrao;
    return {
      mode: tema === 'dark' ? 'dark' : 'light',
      modoPadrao,
      estilo,
      tema,
      setMode: (novoModo) => {
        setModoPadrao(novoModo);
        AsyncStorage.setItem(STORAGE_KEY, novoModo);
      },
      setEstilo: (novoEstilo) => {
        setEstiloState(novoEstilo);
        AsyncStorage.setItem(STORAGE_KEY_ESTILO, novoEstilo);
      },
    };
  }, [estilo, modoPadrao]);

  return (
    <ThemePreferenceContext.Provider value={value}>
      {children}
    </ThemePreferenceContext.Provider>
  );
}

export function useThemePreference() {
  return useContext(ThemePreferenceContext);
}
