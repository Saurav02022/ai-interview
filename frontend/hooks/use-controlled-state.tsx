import * as React from 'react';

interface ControlledStateProps<T> {
  value?: T;
  defaultValue?: T;
  onChange?: (value: T, ...args: unknown[]) => void;
}

export function useControlledState<T>({ value, defaultValue, onChange }: ControlledStateProps<T>): [T | undefined, (next: T, ...args: unknown[]) => void] {
  const [state, setInternalState] = React.useState<T | undefined>(value !== undefined ? value : defaultValue);

  React.useEffect(() => {
    if (value !== undefined) setInternalState(value);
  }, [value]);

  const setState = React.useCallback((next: T, ...args: unknown[]) => {
    setInternalState(next);
    onChange?.(next, ...args);
  }, [onChange]);

  return [state, setState];
}
