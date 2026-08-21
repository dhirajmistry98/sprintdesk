import { renderHook, act } from '@testing-library/react';
import { useToast, useToastStore } from './useToast';

describe('useToast', () => {
  beforeEach(() => {
    useToastStore.getState().clearToasts();
  });

  it('should add a success toast', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.success('Success Title', 'Success Message');
    });

    const toasts = useToastStore.getState().toasts;
    expect(toasts).toHaveLength(1);
    expect(toasts[0]).toMatchObject({
      title: 'Success Title',
      message: 'Success Message',
      type: 'success',
    });
  });

  it('should add an error toast', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.error('Error Title', 'Error Message');
    });

    const toasts = useToastStore.getState().toasts;
    expect(toasts).toHaveLength(1);
    expect(toasts[0]).toMatchObject({
      title: 'Error Title',
      message: 'Error Message',
      type: 'error',
    });
  });

  it('should add an info toast', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.info('Info Title', 'Info Message');
    });

    const toasts = useToastStore.getState().toasts;
    expect(toasts).toHaveLength(1);
    expect(toasts[0]).toMatchObject({
      title: 'Info Title',
      message: 'Info Message',
      type: 'info',
    });
  });

  it('should add a warning toast', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.warning('Warning Title', 'Warning Message');
    });

    const toasts = useToastStore.getState().toasts;
    expect(toasts).toHaveLength(1);
    expect(toasts[0]).toMatchObject({
      title: 'Warning Title',
      message: 'Warning Message',
      type: 'warning',
    });
  });
});
