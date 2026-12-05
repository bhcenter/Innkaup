import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Djúpblár og fjólublár næturhiminn, hvítur og skýr texti.
const { theme, problems } = makeColors({
  label: 'Stjörnuhrap',
  only: 'dark',
  roles: { accent: '#8b9cff', danger: '#ff6b81', success: '#5fd39a', warning: '#f5c26b', pro: '#c792ea' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0b0d2a',
        'surface-1': '#121538',
        'surface-2': '#171a42',
        'surface-3': '#1c1f4a',
        'text-primary': '#ffffff',
        'text-secondary': '#e2e4ff',
        'text-muted': '#b6b9e0',
      },
    },
  },
})

// Fastar stjörnur, reiknaðar einu sinni (sama mynstur í hvert sinn).
function stars(): string {
  let seed = 7
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  let out = ''
  for (let i = 0; i < 140; i++) {
    const x = (rand() * 1600).toFixed(0)
    const y = (rand() * 1000).toFixed(0)
    const r = (0.5 + rand() * 1.1).toFixed(2)
    const cls = i % 3 === 0 ? 'tw a' : i % 3 === 1 ? 'tw b' : 'st'
    const delay = (rand() * 8).toFixed(1)
    out += `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" style="animation-delay:-${delay}s"/>`
  }
  return out
}

// Stjörnuhrap: hali með litbrigðum sem rennur á ská, sést stutt og hverfur mjúklega.
function meteor(i: number, x: number, y: number, dur: number, delay: number): string {
  return `<g class="m" style="animation-duration:${dur}s;animation-delay:${delay}s"><g transform="translate(${x} ${y}) rotate(25)"><rect x="-220" y="-1" width="220" height="2" rx="1" fill="url(#tail)"/><circle r="2.2" fill="#ffffff"/></g></g>`
}

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#060a2e"/>
<stop offset="0.55" stop-color="#151545"/>
<stop offset="1" stop-color="#2c1452"/>
</linearGradient>
<radialGradient id="glow" cx="0.8" cy="0.2" r="0.6">
<stop offset="0" stop-color="#5b2a8a" stop-opacity="0.45"/>
<stop offset="1" stop-color="#5b2a8a" stop-opacity="0"/>
</radialGradient>
<radialGradient id="glow2" cx="0.15" cy="0.9" r="0.5">
<stop offset="0" stop-color="#1e3a8a" stop-opacity="0.4"/>
<stop offset="1" stop-color="#1e3a8a" stop-opacity="0"/>
</radialGradient>
<linearGradient id="tail" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#ffffff" stop-opacity="0"/>
<stop offset="0.7" stop-color="#c9c4ff" stop-opacity="0.45"/>
<stop offset="1" stop-color="#ffffff" stop-opacity="0.95"/>
</linearGradient>
</defs>
<style>
.st { fill: #ffffff; opacity: 0.7; }
.tw { fill: #ffffff; opacity: 0.6; animation: twinkle 7s ease-in-out infinite; }
.b { animation-duration: 11s; }
.m { opacity: 0; animation-name: fall; animation-timing-function: ease-out; animation-iteration-count: infinite; }
@keyframes twinkle { 0%, 100% { opacity: 0.35; } 50% { opacity: 0.9; } }
@keyframes fall {
  0% { opacity: 0; transform: translate(0px, 0px); }
  2% { opacity: 1; }
  9% { opacity: 0; transform: translate(560px, 260px); }
  100% { opacity: 0; transform: translate(560px, 260px); }
}
</style>
<rect width="1600" height="1000" fill="url(#sky)"/>
<rect width="1600" height="1000" fill="url(#glow)"/>
<rect width="1600" height="1000" fill="url(#glow2)"/>
${stars()}
${meteor(0, 200, 120, 14, 1)}
${meteor(1, 900, 60, 19, 6)}
${meteor(2, 500, 380, 23, 12)}
${meteor(3, 1150, 250, 17, 9)}
</svg>`

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'stjornuhrap', glass: { blur: 18, tint: '#0b0d2a', opacity: 0.62 } },
  overrideColorScheme: 'dark',
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)
    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    return <Svg source={SCENE} alt="Djúpblár og fjólublár næturhiminn með stjörnuhröpum" isInteractive />
  })
}
