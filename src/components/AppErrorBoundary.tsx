import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
};

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Uncaught application error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-[#141414] flex items-center justify-center px-6 text-center">
          <div className="max-w-md">
            <h1 className="text-white text-2xl font-light mb-3">
              页面暂时无法显示
            </h1>
            <p className="text-white/50 text-sm mb-8">
              应用遇到了意外问题，请刷新页面后重试。
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bg-[#C4A77D] text-[#1A1A1A] px-6 py-3 text-xs tracking-[0.08em] uppercase font-medium"
            >
              重新加载
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
