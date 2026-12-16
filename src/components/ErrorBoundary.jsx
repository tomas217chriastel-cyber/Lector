import { Component } from 'react';
import { t } from '../lib/i18n.jsx';

export default class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err) { console.error(err); }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div className="page">
        <h1 className="h-l">{t('pageBroke')}</h1>
        <a className="btn" href="#home" onClick={() => this.setState({ err: null })}>{t('backHome')}</a>
      </div>
    );
  }
}
