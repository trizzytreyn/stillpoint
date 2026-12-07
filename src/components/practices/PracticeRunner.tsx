import React from 'react';
import type { MicroPracticeConfig } from '../../engine/types';
import { BreathPacer } from './BreathPacer';
import { ControlSort } from './ControlSort';
import { ReleaseGesture } from './ReleaseGesture';

interface PracticeRunnerProps {
  config: MicroPracticeConfig;
  accentColor: string;
  ephemeralNote?: string;
  onComplete: () => void;
}

export function PracticeRunner({
  config,
  accentColor,
  ephemeralNote,
  onComplete,
}: PracticeRunnerProps) {
  switch (config.type) {
    case 'breath_pacer':
      return (
        <BreathPacer
          config={config}
          accentColor={accentColor}
          onComplete={onComplete}
        />
      );
    case 'control_sort':
      return (
        <ControlSort
          config={config}
          accentColor={accentColor}
          ephemeralNote={ephemeralNote}
          onComplete={onComplete}
        />
      );
    case 'release_gesture':
      return (
        <ReleaseGesture
          config={config}
          accentColor={accentColor}
          ephemeralNote={ephemeralNote}
          onComplete={onComplete}
        />
      );
  }
}
