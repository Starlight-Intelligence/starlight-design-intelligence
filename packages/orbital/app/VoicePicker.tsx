'use client'

import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import { VOICES, type VoiceId } from '../content/orbital'

/** Three stops on one line, and a pearl that travels between them. */
export function VoicePicker({ voice, onPick, onNear }: { voice: VoiceId; onPick: (voice: VoiceId) => void; onNear?: () => void }) {
  return (
    <SegmentedControl className="orb-voice" aria-label="Voice" value={voice} onValueChange={(next: string | null) => { if (next) onPick(next as VoiceId) }} onPointerEnter={onNear} onFocus={onNear}>
      <SegmentedControlIndicator />
      {VOICES.map((v) => <SegmentedControlItem key={v.id} value={v.id}>{v.name}</SegmentedControlItem>)}
    </SegmentedControl>
  )
}
