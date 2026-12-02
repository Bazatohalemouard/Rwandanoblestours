import { Component } from "react";
import PropTypes from "prop-types";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Uncaught UI error:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="grid min-h-screen place-items-center bg-[#FAF7F2] px-4 text-center">
          <div className="max-w-md rounded-2xl border border-[#EDE8DF] bg-white p-6 shadow-sm">
            <h1 className="font-display text-xl font-bold text-[#3D1F1F]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#6B6258]">
              {this.state.error.message || "An unexpected error occurred while loading this page."}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#3D1F1F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5C3030]"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
};
