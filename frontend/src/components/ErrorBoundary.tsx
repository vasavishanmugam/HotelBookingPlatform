import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
    state: State = {hasError: false};

    static getDerivedStateFromError(): State {

        return {hasError: true};
    }
    componentDidCatch(error: Error, info: ErrorInfo): void {
        console.error("Uncaught UI error:", error, info);
    }

    render() {
        if (this.state.hasError)
        {
            return (
                <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-8 max-w-md w-full text-center">
                        <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
                        <h1 className="text-xl font-bold text-gray-900 mb-2">Something went wrong</h1>
                        <p className="text-sm text-gray-600 mb-6">
                            An unexpected error occurred while rendering this page.
                        </p>
                        <button onClick={()=> window.location.reload()}
                        className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700">
                            Reload Page
                        </button>
                    </div>
                </div>
            );
        }
        
        return this.props.children;
    }
}