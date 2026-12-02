import React from 'react';

export default class EventErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="v-empty" role="alert">
          <p className="v-empty__title">&gt; RUNTIME_ERROR: Failed to render directory.</p>
          <button
            type="button"
            className="v-btn v-btn--primary"
            onClick={() => this.setState({ hasError: false })}
          >
            Reload Directory
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}