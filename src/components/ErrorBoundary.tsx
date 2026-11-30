import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'حدث خطأ غير متوقع في المنصة.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage = 'نعتذر، حدث خلل تقني مؤقت أثناء عرض هذه الصفحة.';
      if (this.state.message.includes('Missing or insufficient permissions')) {
        friendlyMessage = 'لا تتوفر الصلاحية الكافية لإتمام هذا الإجراء. يرجى التأكد من تسجيل الدخول بالحساب المناسب.';
      }
      return (
        <div
          dir="rtl"
          className="min-h-screen flex items-center justify-center bg-[#FAF7F0] dark:bg-[#0D1512] p-6 text-[#1C2420] dark:text-[#F4EFE6]"
        >
          <div className="max-w-lg w-full rounded-2xl border border-[#E2D9C8] dark:border-[#243830] bg-white dark:bg-[#14201B] p-8 text-center shadow-sm">
            <h1 className="font-amiri text-2xl font-bold text-[#0E4D38] dark:text-[#D4AF5F] mb-3">
              تنبيه في الموسوعة الإسلامية الشاملة
            </h1>
            <p className="text-sm leading-relaxed text-[#4A5851] dark:text-[#C8D1CC] mb-6">
              {friendlyMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-xl bg-[#0E4D38] text-white text-sm font-medium hover:bg-[#156B4E] transition-colors"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
