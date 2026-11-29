import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected UI runtime error',
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('[JustRats ErrorBoundary]', error, errorInfo);
  }

  handleRecover = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  handleHardReload = (): void => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen w-full bg-[#090D16] text-white flex flex-col items-center justify-center p-6 text-center select-none"
        >
          <div className="max-w-sm w-full rounded-3xl bg-[#131C2E] border border-amber-500/30 p-6 shadow-2xl">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-2xl">
              🛡️
            </div>
            <h2 className="text-base font-black text-amber-300 mb-2">
              محافظ پایداری سیستم فعال شد
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              یک خطای موقت در نمایش رابط کاربری رخ داد. دارایی‌ها، سکه‌ها و سطح شما کاملاً امن و محفوظ است.
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={this.handleRecover}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-xs shadow-md active:scale-95 transition"
              >
                ادامه سریع بازی
              </button>
              <button
                type="button"
                onClick={this.handleHardReload}
                className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 font-bold text-xs transition"
              >
                بارگذاری مجدد صفحه
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
