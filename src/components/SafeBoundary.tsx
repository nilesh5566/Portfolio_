'use client';

import { Component, type ReactNode } from 'react';

// If anything inside throws (e.g. the 3D scene on a device without WebGL), show the fallback
// instead of letting the error blank the whole page.
export default class SafeBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err: unknown) { console.warn('3D scene disabled:', err); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
