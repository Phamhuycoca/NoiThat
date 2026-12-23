import { createContext, useContext } from 'react';

/** live: website; preview: xem bản nháp; edit: bên trong trình dựng. */
export type RenderMode = 'live' | 'preview' | 'edit';

const Context = createContext<RenderMode>('live');

export const RenderModeProvider = Context.Provider;
export const useRenderMode = () => useContext(Context);
