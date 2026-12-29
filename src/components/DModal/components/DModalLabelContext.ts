import { createContext } from 'react';

export type ModalLabelContextValue = {
  /**
   * Id que el `aria-labelledby` de DModal espera en el título
   * (`${name}Label`), o `undefined` cuando el consumidor ya nombró el diálogo.
   */
  labelId?: string;
  /**
   * El header avisa si trae título. Lo dice en su efecto de capa, antes de que
   * el id llegue al DOM, así que el diálogo queda nombrado desde el primer
   * momento; un título puesto fuera del header lo encuentra DModal por su
   * cuenta, mirando el DOM.
   */
  setLabelled?: (labelled: boolean) => void;
};

/**
 * Lo provee DModal; fuera de un DModal no hay id ni a quién avisar.
 */
const DModalLabelContext = createContext<ModalLabelContextValue>({});

export default DModalLabelContext;
