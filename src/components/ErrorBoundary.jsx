import { Component } from 'react';
import { Arrow } from './ui.jsx';

// Keeps the rest of the app alive when one page throws.
export default class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error(error, info.componentStack); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="page">
        <div className="phi end">
          <h1 className="h-l">Táto stránka sa pokazila.</h1>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 13, alignItems: 'flex-start' }}>
            <span className="m mute">{String(this.state.error.message || this.state.error).slice(0, 200)}</span>
            <a className="btn vi" href="#domov" onClick={() => this.setState({ error: null })}>Späť domov <Arrow /></a>
          </div>
        </div>
      </div>
    );
  }
}
