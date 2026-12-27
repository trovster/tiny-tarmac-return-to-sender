import { PauseIcon, PlayIcon, RefreshIcon, VolumeHighIcon, VolumeMute02Icon, NotebookIcon, PackageIcon, Cancel01Icon, EraserIcon, ArrowTurnBackwardIcon, VibrateIcon } from '@hugeicons/core-free-icons'

type Icon = readonly (readonly [string, { readonly [key: string]: string | number }])[]
/** Hugeicons are `[tag, attributes][]` trees: render one to an inline SVG string that inherits `currentColor` and the font size. */
const svg = (icon: Icon) =>
  `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" aria-hidden="true" focusable="false">${icon
    .map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).filter(([k]) => k !== 'key').map(([k, v]) => `${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${v}"`).join(' ')}/>`)
    .join('')}</svg>`

export const icons = {
  pause: svg(PauseIcon), play: svg(PlayIcon), sound: svg(VolumeHighIcon), muted: svg(VolumeMute02Icon), reset: svg(RefreshIcon),
  notes: svg(NotebookIcon), box: svg(PackageIcon), close: svg(Cancel01Icon), rub: svg(EraserIcon), flip: svg(ArrowTurnBackwardIcon), shake: svg(VibrateIcon),
}
