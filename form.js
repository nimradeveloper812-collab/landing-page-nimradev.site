// Project cross-sections of a trefoil onto a high-resolution canvas.
const canvas = document.querySelector('.form')
const ctx = canvas.getContext('2d')
const tau = 2 * Math.PI
const { sin, cos, hypot } = Math
function point(t) {
  const x = sin(t) + 2 * sin(2*t)
  const y = cos(t) - 2 * cos(2*t)
  const z = -1.25 * sin(3*t)
  return [x, y * .93 - z * .37, z * .93 + y * .37]
}
ctx.translate(600, 592)
ctx.rotate(.34)
ctx.scale(148,148)
const rings = Array.from({length:360}, (_,i) => {
  const t = tau * i / 360
  const [x,y,z] = point(t)
  const [u,v,w] = point(t+.001)
  const angle = Math.atan2(v-y,u-x)
  const tilt = Math.abs(w-z)/hypot(u-x,v-y,w-z)
  return {x,y,z,angle,tilt,t}
})
rings.sort((a,b)=>a.z-b.z)
for (const {x,y,z,angle,tilt,t} of rings) {
  const r = .76 + .09*cos(3*t)
  ctx.beginPath()
  ctx.ellipse(x,y,r*tilt,r,angle,0,tau)
  ctx.fillStyle = 'rgba(8,15,42,.17)'
  ctx.fill()
  const light = 56 + 13*z
  const color = ctx.createLinearGradient(x-r,y-r,x+r,y+r)
  color.addColorStop(0, 'hsl(190 100% '+(light+15)+'%)')
  color.addColorStop(.55, 'hsl(225 100% '+light+'%)')
  color.addColorStop(1, 'hsl(254 95% '+(light+4)+'%)')
  ctx.lineWidth = .012
  ctx.strokeStyle = color
  ctx.stroke()
}
