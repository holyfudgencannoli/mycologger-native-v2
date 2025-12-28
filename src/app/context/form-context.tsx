// src/context/FormContext.tsx
import React, {
  createContext,
  useReducer,
  ReactNode,
  Dispatch,
  JSX,
} from "react";
import {
  FormState,
  FormAction,
  formReducer,
  initialFormState,
} from "./form-reducer";

/* ---------- Context Value ------------------------------------- */
export type FormContextValue = FormState & {
  setField: <K extends keyof FormState>(field: K, value: FormState[K]) => void;
  resetForm: () => void;
};

/* ---------- Create Context ------------------------------------ */
export const FormStateContext = createContext<FormContextValue>(
  {} as FormContextValue
);

/* ---------- Provider ------------------------------------------ */
export function FormStateProvider({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const [state, dispatch] = useReducer(formReducer, initialFormState);

  /* helper that keeps the type of `field` in sync with its value */
  const setField = <K extends keyof FormState>(
    field: K,
    value: FormState[K]
  ) => {
    dispatch({ type: "SET_FIELD", field, value });
  };

  const resetForm = () => dispatch({ type: "RESET_FORM" });

  return (
    <FormStateContext.Provider
      value={{
        ...state,
        setField,
        resetForm,
      }}
    >
      {children}
    </FormStateContext.Provider>
  );
}
